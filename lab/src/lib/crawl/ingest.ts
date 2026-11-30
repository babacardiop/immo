import { createHash } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prismaLab } from "@/lib/db";
import type { Connector, ParsedDetail, ParsedListing } from "@/lib/connectors/types";
import { CrawlBlockedError, PoliteFetcher } from "@/lib/crawl/polite-fetcher";

/**
 * Price at 4 significant digits for change detection: some sites recompute their XOF figure from another
 * currency at every page view (Arkadia: 249 999 854 → 250 000 040), which is not a price change.
 */
export function roughPrice(p: bigint | null | undefined): string {
  if (p == null) return "";
  const n = Number(p);
  if (n < 10_000) return String(n);
  const scale = 10 ** (Math.floor(Math.log10(n)) - 3);
  return String(Math.round(n / scale) * scale);
}

/** Hash of the index-page fields that matter for change detection. */
export function contentHash(l: ParsedListing) {
  const key = [l.title, l.transaction, l.propertyType, roughPrice(l.priceXof), l.surfaceM2, l.bedrooms, l.locationRaw]
    .map((v) => v ?? "")
    .join("|");
  return createHash("sha256").update(key).digest("hex");
}

/** Complete index crawls an ad may be missing from before it is archived (it reappears → un-archived). */
export const MISSED_RUNS_TO_ARCHIVE = 3;

/**
 * A removed ad often redirects to the home page or its category. A redirect to a page at least as deep
 * (slug renamed, trailing slash, http→https) keeps the ad alive.
 */
export function redirectedAway(requested: string, final: string): boolean {
  const norm = (u: string) => {
    const x = new URL(u);
    return { host: x.hostname.replace(/^www\./, ""), path: decodeURIComponent(x.pathname).replace(/\/+$/, "").toLowerCase() };
  };
  const a = norm(requested);
  const b = norm(final);
  if (a.host === b.host && a.path === b.path) return false;
  const depth = (p: string) => p.split("/").filter(Boolean).length;
  return a.host !== b.host || depth(b.path) < depth(a.path);
}

export type IngestOptions = {
  maxPages: number;
  /** Max ad pages fetched this run (new / changed ads first, then backfill). 0 = none. */
  maxDetails?: number;
  /** Stop after this many consecutive pages without a single new ad. */
  stopAfterStalePages?: number;
  /** Max ad pages opened to check that ads missing from this run's index are still online. 0 = none. */
  maxVerifications?: number;
  triggeredById?: string | null;
  log?: (msg: string) => void;
};

/** Detail values win over index values, but never erase them with null. */
function detailData(d: ParsedDetail): Prisma.ListingRawUpdateInput {
  const data: Record<string, unknown> = { detailFetchedAt: new Date() };
  for (const [k, v] of Object.entries(d)) {
    if (v == null || k === "notAnAd" || k === "unavailable") continue;
    data[k === "sellerName" ? "agencyName" : k] = v;
  }
  if (d.unavailable) Object.assign(data, { removedAt: new Date(), removalReason: "SOLD_OUT" });
  return data as Prisma.ListingRawUpdateInput;
}

export async function runIngest(connector: Connector, opts: IngestOptions) {
  const log = opts.log ?? (() => {});
  const source = await prismaLab.source.findUniqueOrThrow({ where: { slug: connector.slug } });
  if (source.status === "EXCLUDED" || source.status === "DEAD") {
    throw new Error(`Source ${source.slug} is ${source.status} — refusing to crawl`);
  }
  if (!source.tosReviewed) throw new Error(`Source ${source.slug}: ToS not reviewed — refusing to crawl`);

  const run = await prismaLab.ingestRun.create({
    data: { sourceId: source.id, kind: "CRAWL", triggeredById: opts.triggeredById ?? null },
  });
  const stats = { fetched: 0, inserted: 0, updated: 0, unchanged: 0, details: 0, errors: 0 };
  const fetcher = new PoliteFetcher(source.baseUrl, connector.minDelayMs);
  const maxDetails = connector.parseDetail ? (opts.maxDetails ?? 0) : 0;
  let status: "SUCCEEDED" | "PARTIAL" | "FAILED" = "SUCCEEDED";
  let notes = "";
  let stale = 0;
  /** The index was walked to its real end (empty page, 404, end of the page plan) without failed pages. */
  let endedNaturally = false;
  let indexErrors = 0;
  let consecutiveErrors = 0;
  const runStart = new Date();
  const lifecycle = { missed: 0, archived: 0, verified: 0, gone: 0 };

  const fetchDetail = async (id: string, url: string) => {
    if (stats.details >= maxDetails) return;
    try {
      const d = connector.parseDetail!(await fetcher.get(url));
      if (d.notAnAd) {
        await prismaLab.listingRaw.delete({ where: { id } });
        return;
      }
      await prismaLab.listingRaw.update({ where: { id }, data: detailData(d) });
      stats.details++;
    } catch (e) {
      if (e instanceof CrawlBlockedError) throw e;
      // 404 / 410 on an ad page = the ad was taken down: record it (and stop backfilling it).
      const gone = (e as Error).message.match(/^HTTP (404|410) /)?.[1];
      if (gone) {
        await prismaLab.listingRaw.update({ where: { id }, data: { removedAt: new Date(), removalReason: `HTTP_${gone}` } });
        log(`détail ${url}: annonce retirée`);
        return;
      }
      stats.errors++;
      log(`détail ${url}: ${(e as Error).message}`);
    }
  };

  /** Ads absent from this run's index: count the miss (complete index only), archive after 3, check their page. */
  const trackTakedowns = async () => {
    if (status !== "SUCCEEDED") return;
    const unseen = { sourceId: source.id, removedAt: null, lastSeenAt: { lt: runStart } };
    if (endedNaturally && indexErrors === 0 && !connector.partialIndex && stats.fetched > 0) {
      lifecycle.missed = (await prismaLab.listingRaw.updateMany({ where: unseen, data: { missedRuns: { increment: 1 } } })).count;
      lifecycle.archived = (
        await prismaLab.listingRaw.updateMany({
          where: { ...unseen, missedRuns: { gte: MISSED_RUNS_TO_ARCHIVE } },
          data: { removedAt: new Date(), removalReason: "MISSING_FROM_INDEX" },
        })
      ).count;
    }
    const budget = connector.noAdPages ? 0 : (opts.maxVerifications ?? 0);
    if (!budget) return;
    const toCheck = await prismaLab.listingRaw.findMany({
      where: unseen,
      orderBy: [{ lastVerifiedAt: { sort: "asc", nulls: "first" } }, { lastSeenAt: "asc" }],
      take: budget,
      select: { id: true, url: true },
    });
    for (const ad of toCheck) {
      const reason = await checkAd(ad.url);
      lifecycle.verified++;
      if (reason) lifecycle.gone++;
      await prismaLab.listingRaw.update({
        where: { id: ad.id },
        data: { lastVerifiedAt: new Date(), ...(reason ? { removedAt: new Date(), removalReason: reason } : {}) },
      });
    }
    log(
      `suivi : ${lifecycle.missed} absentes de l'index · ${lifecycle.archived} archivées (absentes ${MISSED_RUNS_TO_ARCHIVE} fois) · ${lifecycle.verified} vérifiées dont ${lifecycle.gone} retirées`,
    );
  };

  /** Opens an ad page: the takedown reason, or null when the ad is still online (or it can't be told). */
  const checkAd = async (url: string): Promise<string | null> => {
    try {
      const { html, finalUrl } = await fetcher.getPage(url);
      if (redirectedAway(url, finalUrl)) return "REDIRECTED";
      if (connector.parseDetail) {
        const d = connector.parseDetail(html);
        if (d.notAnAd) return "PAGE_CHANGED";
        if (d.unavailable) return "SOLD_OUT";
      }
      return null;
    } catch (e) {
      if (e instanceof CrawlBlockedError) throw e;
      const gone = (e as Error).message.match(/^HTTP (404|410) /)?.[1];
      if (gone) return `HTTP_${gone}`;
      log(`vérif ${url}: ${(e as Error).message}`);
      return null;
    }
  };

  try {
    const seenPages = new Set<string>();
    for (let page = 1; page <= opts.maxPages; page++) {
      const url = connector.pageUrl(page);
      // A connector with a finite page plan returns the same URL past its last page.
      if (seenPages.has(url)) {
        notes ||= `${page - 1} pages — fin du plan`;
        endedNaturally = true;
        break;
      }
      seenPages.add(url);
      let listings: ParsedListing[];
      try {
        listings = connector.parseIndex(await fetcher.get(url), new Date(), url);
        stats.fetched++;
        consecutiveErrors = 0;
      } catch (e) {
        if (e instanceof CrawlBlockedError) throw e;
        // 404 = page past the end; 400 = WordPress REST "rest_post_invalid_page_number".
        if (/^HTTP 40[04] /.test((e as Error).message) && page > 1) {
          if (connector.continueOnEmpty) {
            log(`page ${page}: 404 (segment terminé)`);
            continue;
          }
          notes = `page ${page} introuvable (404) — fin des résultats`;
          endedNaturally = true;
          break;
        }
        stats.errors++;
        indexErrors++;
        log(`page ${page}: ${(e as Error).message}`);
        // Site down / timing out: don't hammer it page after page — retry next run.
        if (++consecutiveErrors >= 5) {
          status = "PARTIAL";
          notes = `${consecutiveErrors} pages d'index en échec d'affilée — site injoignable, arrêt`;
          break;
        }
        continue;
      }
      if (listings.length === 0) {
        if (connector.continueOnEmpty) {
          log(`page ${page}: vide (segment suivant)`);
          continue;
        }
        notes = `page ${page} vide — fin des résultats`;
        endedNaturally = true;
        break;
      }

      const existing = await prismaLab.listingRaw.findMany({
        where: { sourceId: source.id, externalId: { in: listings.map((l) => l.externalId) } },
        select: { id: true, externalId: true, contentHash: true, detailFetchedAt: true },
      });
      const byId = new Map(existing.map((e) => [e.externalId, e]));
      const needDetail: { id: string; url: string }[] = [];
      let newOnPage = 0;
      const now = new Date();

      for (const l of listings) {
        const hash = contentHash(l);
        const prev = byId.get(l.externalId);
        const inline: object | null = l.detail ? detailData(l.detail) : null;
        const fields = {
          url: l.url,
          title: l.title,
          transaction: l.transaction,
          propertyType: l.propertyType,
          priceXof: l.priceXof,
          priceRaw: l.priceRaw,
          surfaceM2: l.surfaceM2,
          bedrooms: l.bedrooms,
          city: l.city,
          locationRaw: l.locationRaw,
          agencyName: l.sellerName,
          ...(l.sellerPhone ? { sellerPhone: l.sellerPhone } : {}),
          ...(l.lat != null && l.lng != null ? { lat: l.lat, lng: l.lng } : {}),
          contentHash: hash,
        };
        const observation = { create: { runId: run.id, priceXof: l.priceXof, surfaceM2: l.surfaceM2, contentHash: hash } };

        if (!prev) {
          const created = await prismaLab.listingRaw.create({
            data: { ...fields, ...(inline as object), sourceId: source.id, externalId: l.externalId, postedAt: l.postedAt, lastRunId: run.id, observations: observation },
            select: { id: true },
          });
          byId.set(l.externalId, { id: created.id, externalId: l.externalId, contentHash: hash, detailFetchedAt: inline ? new Date() : null });
          if (!inline) needDetail.push({ id: created.id, url: l.url });
          stats.inserted++;
          newOnPage++;
        } else if (prev.contentHash !== hash) {
          // Don't erase values that only the ad page provides (price, type… on feed-based sources).
          const nonNull = Object.fromEntries(Object.entries(fields).filter(([, v]) => v != null));
          await prismaLab.listingRaw.update({
            where: { id: prev.id },
            data: { ...nonNull, ...inline, lastSeenAt: now, removedAt: null, removalReason: null, missedRuns: 0, lastRunId: run.id, observations: observation },
          });
          if (!inline) needDetail.push({ id: prev.id, url: l.url });
          stats.updated++;
        } else {
          await prismaLab.listingRaw.update({
            where: { id: prev.id },
            data: {
              lastSeenAt: now,
              removedAt: null,
              removalReason: null,
              missedRuns: 0,
              lastRunId: run.id,
              ...(l.sellerPhone ? { sellerPhone: l.sellerPhone } : {}),
              ...(inline && !prev.detailFetchedAt ? inline : {}),
            },
          });
          if (!prev.detailFetchedAt && !inline) needDetail.push({ id: prev.id, url: l.url });
          stats.unchanged++;
        }
      }

      for (const d of needDetail) await fetchDetail(d.id, d.url);
      log(`page ${page}: ${listings.length} annonces, ${newOnPage} nouvelles, détails ${stats.details}/${maxDetails}`);
      stale = newOnPage === 0 ? stale + 1 : 0;
      // Segmented connectors (rent then sale, one segment per type…) are bounded by their page plan:
      // a stale run inside one segment must not skip the next segments.
      if (opts.stopAfterStalePages && !connector.continueOnEmpty && stale >= opts.stopAfterStalePages && stats.details >= maxDetails) {
        notes = `${stale} pages sans nouveauté — arrêt`;
        break;
      }
    }

    // Backfill: older ads of this source never opened yet, while budget remains.
    if (stats.details < maxDetails) {
      const backlog = await prismaLab.listingRaw.findMany({
        where: { sourceId: source.id, detailFetchedAt: null, removedAt: null },
        orderBy: { lastSeenAt: "desc" },
        take: maxDetails - stats.details,
        select: { id: true, url: true },
      });
      for (const b of backlog) await fetchDetail(b.id, b.url);
      if (backlog.length) log(`rattrapage détails : ${backlog.length}`);
    }

    await trackTakedowns();
  } catch (e) {
    status = e instanceof CrawlBlockedError ? "PARTIAL" : "FAILED";
    notes = (e as Error).message;
    log(`STOP: ${notes}`);
    if (e instanceof CrawlBlockedError) {
      await prismaLab.source.update({ where: { id: source.id }, data: { status: "PAUSED", notes: `Auto-pause : ${notes}` } });
    }
  }

  await prismaLab.ingestRun.update({
    where: { id: run.id },
    data: {
      status,
      finishedAt: new Date(),
      fetched: stats.fetched + stats.details,
      inserted: stats.inserted,
      updated: stats.updated,
      errors: stats.errors,
      notes: [
        notes,
        `index: ${stats.fetched}`,
        `détails: ${stats.details}`,
        `inchangées: ${stats.unchanged}`,
        lifecycle.verified || lifecycle.missed ? `absentes: ${lifecycle.missed} · archivées: ${lifecycle.archived + lifecycle.gone}` : "",
      ]
        .filter(Boolean)
        .join(" · "),
    },
  });
  if (status !== "FAILED" && source.status === "APPROVED") {
    await prismaLab.source.update({ where: { id: source.id }, data: { status: "ACTIVE", enabled: true } });
  }
  return { runId: run.id, status, ...stats, notes, indexComplete: endedNaturally && indexErrors === 0 && !connector.partialIndex, ...lifecycle };
}

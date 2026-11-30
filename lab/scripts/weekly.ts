// Weekly lab run — every crawlable source, in parallel (one PoliteFetcher per site: ≥5 s between
// requests to the same host). For each source:
//   1. walk the whole index (no "stale pages" early stop) → new ads, price / content changes;
//   2. read ad pages of new / changed / never-read ads (budget --details);
//   3. takedowns: ads missing from a COMPLETE index get a miss (3 misses → archived MISSING_FROM_INDEX);
//      ads unseen this run get their page re-opened (budget --verify): 404 / 410 / redirect to a category /
//      "SoldOut" → archived with that reason. An ad that shows up again is un-archived.
// Then prints the lifecycle report (active, new, archived by reason, median days online) and stores it
// in LabAuditLog (action WEEKLY_RUN).
//
//   npm run weekly                      # full run
//   npm run weekly -- --only=expat-dakar,habita-sn --pages=50
//   npm run weekly -- --report-only     # report on the last 7 days, no crawling
import { prismaLab } from "../src/lib/db";
import { CONNECTORS } from "../src/lib/connectors";
import { runIngest } from "../src/lib/crawl/ingest";

const arg = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const flag = (name: string) => process.argv.includes(`--${name}`);

type Row = { slug: string; active: number; new_week: number; archived_week: number; archived_total: number; median_days: number | null; active_age: number | null };

async function report(since: Date) {
  const rows: Row[] = await prismaLab.$queryRaw`
    select s.slug,
      count(*) filter (where l."removedAt" is null)::int as active,
      count(*) filter (where l."firstSeenAt" >= ${since})::int as new_week,
      count(*) filter (where l."removedAt" >= ${since})::int as archived_week,
      count(*) filter (where l."removedAt" is not null)::int as archived_total,
      -- Online period of ads we saw alive then lost: publication (or 1st sighting) → midpoint between the last
      -- sighting and the detection. Ads already let / sold at first sight (archived < 1 day after) are left out.
      round((percentile_cont(0.5) within group (order by greatest(0, extract(epoch from (
          l."lastSeenAt" + (l."removedAt" - l."lastSeenAt") / 2 - coalesce(l."postedAt", l."firstSeenAt"))) / 86400))
        filter (where l."removedAt" > l."firstSeenAt" + interval '1 day'))::numeric, 0)::float as median_days,
      round((percentile_cont(0.5) within group (order by greatest(0, extract(epoch from (now() - coalesce(l."postedAt", l."firstSeenAt"))) / 86400))
        filter (where l."removedAt" is null))::numeric, 0)::float as active_age
    from "ListingRaw" l join "Source" s on s.id = l."sourceId"
    group by s.slug order by active desc`;
  const reasons: { reason: string | null; n: number }[] = await prismaLab.$queryRaw`
    select "removalReason" as reason, count(*)::int as n from "ListingRaw"
    where "removedAt" >= ${since} group by 1 order by 2 desc`;

  const pad = (v: unknown, n: number) => String(v ?? "—").padStart(n);
  console.log(`\nCycle de vie des annonces depuis le ${since.toISOString().slice(0, 10)}`);
  console.log(`${"source".padEnd(24)}${pad("actives", 9)}${pad("nouvelles", 11)}${pad("retirées", 10)}${pad("archivées", 11)}${pad("âge actives", 13)}${pad("j. en ligne", 13)}`);
  for (const r of rows)
    console.log(`${r.slug.padEnd(24)}${pad(r.active, 9)}${pad(r.new_week, 11)}${pad(r.archived_week, 10)}${pad(r.archived_total, 11)}${pad(r.active_age, 13)}${pad(r.median_days, 13)}`);
  const sum = (k: keyof Row) => rows.reduce((a, r) => a + Number(r[k] ?? 0), 0);
  console.log(`${"TOTAL".padEnd(24)}${pad(sum("active"), 9)}${pad(sum("new_week"), 11)}${pad(sum("archived_week"), 10)}${pad(sum("archived_total"), 11)}`);
  console.log(`Motifs de retrait cette semaine : ${reasons.map((r) => `${r.reason ?? "?"} ${r.n}`).join(" · ") || "aucun"}`);
  console.log("âge actives = médiane, en jours, depuis la publication (ou la 1re vue) des annonces encore en ligne.");
  console.log("j. en ligne = médiane des annonces vues en ligne puis retirées : publication → milieu de [dernière vue, détection].");
  return { rows, reasons };
}

async function main() {
  const start = new Date();
  if (flag("report-only")) {
    await report(new Date(start.getTime() - 7 * 86_400_000));
    return;
  }
  const maxPages = Number(arg("pages") ?? 500);
  const maxDetails = Number(arg("details") ?? 300);
  const maxVerifications = Number(arg("verify") ?? 300);
  const only = arg("only")?.split(",");

  const sources = await prismaLab.source.findMany({
    where: {
      slug: { in: CONNECTORS.map((c) => c.slug).filter((s) => !only || only.includes(s)) },
      status: { in: ["APPROVED", "ACTIVE"] },
      tosReviewed: true,
    },
    select: { slug: true },
  });
  console.log(`Passage hebdomadaire ${start.toISOString()} — ${sources.length} sources : ${sources.map((s) => s.slug).join(", ")}`);

  const results = await Promise.allSettled(
    sources.map((s) =>
      runIngest(CONNECTORS.find((c) => c.slug === s.slug)!, {
        maxPages,
        maxDetails,
        maxVerifications,
        log: (m) => console.log(`[${s.slug}] ${m}`),
      }),
    ),
  );

  console.log("\nRésumé des crawls");
  const runs = results.map((r, i) => {
    const slug = sources[i].slug;
    if (r.status === "rejected") {
      console.log(`  ${slug}: ÉCHEC ${(r.reason as Error).message.split("\n")[0]}`);
      return { slug, status: "FAILED" };
    }
    const v = r.value;
    console.log(
      `  ${slug}: ${v.status} · +${v.inserted} nouvelles · ${v.updated} modifiées · ${v.details} détails · index ${v.indexComplete ? "complet" : "partiel"} · ${v.missed} absentes · ${v.archived + v.gone} archivées · ${v.errors} erreurs`,
    );
    return { slug, status: v.status, inserted: v.inserted, updated: v.updated, complete: v.indexComplete, missed: v.missed, archived: v.archived + v.gone, errors: v.errors };
  });

  const { rows, reasons } = await report(start);
  await prismaLab.labAuditLog.create({
    data: {
      action: "WEEKLY_RUN",
      entity: "Lab",
      meta: JSON.parse(JSON.stringify({ startedAt: start, finishedAt: new Date(), runs, reasons, totals: { active: rows.reduce((a, r) => a + r.active, 0) } })),
    },
  });
}

main().finally(() => prismaLab.$disconnect());

import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { allPhotos } from "@/lib/content/photos";
import { absoluteUrl } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "Crédits photos | EverGreen",
  description: "Auteurs et licences des photos utilisées sur le site EverGreen.",
  alternates: { canonical: absoluteUrl("/credits-photos") },
};

export default function CreditsPhotosPage() {
  const photos = allPhotos();
  return (
    <PageShell
      crumbs={[{ href: "/", label: "Accueil" }, { label: "Crédits photos" }]}
      title="Crédits photos"
      description="Les photos d’illustration viennent de Wikimedia Commons, sous licence libre. Les photos des annonces sont celles des biens."
      wide={false}
    >
      <ul className="divide-y divide-[var(--color-steel)]/25 rounded-[var(--radius-card)] border border-[var(--color-steel)]/30 bg-[var(--color-surface)]">
        {photos.map((p) => (
          <li key={p.src} className="px-5 py-4 text-sm">
            <p className="font-medium text-[var(--color-ink)]">{p.alt}</p>
            <p className="mt-1 text-[var(--color-muted)]">
              {p.author} ·{" "}
              {p.licenseUrl ? (
                <a href={p.licenseUrl} className="underline" rel="license noopener" target="_blank">
                  {p.license}
                </a>
              ) : (
                p.license
              )}{" "}
              ·{" "}
              <a href={p.sourceUrl} className="underline" rel="noopener" target="_blank">
                Source
              </a>
              {p.license.includes("BY") ? " · Redimensionnée" : null}
            </p>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}

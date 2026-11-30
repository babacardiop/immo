import Link from "next/link";
import { listFeaturedPublic } from "@/lib/listings/public-query";
import { ListingCard } from "@/components/listing-card";

export async function HomePremier() {
  const items = await listFeaturedPublic(6);

  return (
    <section className="bg-[var(--color-surface)] px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-leaf)]">
              Sélection
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-brand-serif)] text-3xl font-semibold tracking-tight sm:text-4xl">
              Biens phares
            </h2>
            <p className="mt-2 max-w-lg text-sm text-[var(--color-muted)]">
              Critères clairs, contact direct — stock agence publié.
            </p>
          </div>
          <Link
            href="/acheter"
            className="inline-flex rounded-[var(--radius-md)] bg-[var(--brand)] hover:bg-[var(--brand-hover)] px-5 py-2.5 text-sm font-medium text-[var(--on-brand)]"
          >
            Voir tous les biens →
          </Link>
        </div>

        {items.length > 0 ? (
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-[var(--radius-card)] border border-dashed border-[var(--color-steel)]/50 px-6 py-12 text-center">
            <p className="text-lg font-semibold text-[var(--color-ink)]">
              Les premières annonces arrivent.
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--color-muted)]">
              Dites-nous ce que vous cherchez : on vous écrit dès qu’un bien
              correspond.
            </p>
            <Link
              href="/contact"
              className="mt-6 inline-flex rounded-[var(--radius-md)] bg-[var(--brand)] hover:bg-[var(--brand-hover)] px-5 py-2.5 text-sm font-medium text-[var(--on-brand)]"
            >
              Décrire ma recherche
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

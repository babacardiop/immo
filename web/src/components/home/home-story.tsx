import Image from "next/image";
import Link from "next/link";
import { PHOTOS } from "@/lib/content/photos";

/** Story grid: what EverGreen checks before a listing goes live. */
export function HomeStory() {
  const left = PHOTOS.mermozRueVillas;
  const right = PHOTOS.terrainsKeurMbaye;
  return (
    <section className="bg-[var(--color-surface)] px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="max-w-xl font-[family-name:var(--font-brand-serif)] text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
            Votre prochain chez-vous mérite mieux qu’une annonce floue.
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-[var(--color-muted)]">
            Chaque fiche affiche des critères clairs, le type de titre et un
            contact direct avec l’agence.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          <div className="relative min-h-[300px] overflow-hidden rounded-[var(--radius-card)] lg:col-span-5 lg:min-h-[420px]">
            <Image
              src={left.src}
              alt={left.alt}
              fill
              className="object-cover object-center"
              sizes="(max-width:1024px) 100vw, 40vw"
            />
          </div>

          <div className="flex flex-col justify-center rounded-[var(--radius-card)] bg-[var(--color-bg)] px-8 py-10 lg:col-span-3">
            <h3 className="text-xl font-semibold text-[var(--color-ink)]">
              Avant la visite, on vérifie.
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-[var(--color-muted)]">
              <li>Type de titre : titre foncier, bail ou délibération</li>
              <li>Mandat signé avec le propriétaire</li>
              <li>Au moins 3 photos du bien</li>
            </ul>
            <Link
              href="/agence"
              className="mt-6 inline-flex self-start rounded-[var(--radius-md)] border border-[var(--color-steel)]/50 bg-[var(--color-surface)] px-5 py-2 text-sm font-medium"
            >
              Notre méthode
            </Link>
          </div>

          <div className="flex flex-col lg:col-span-4">
            <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-[var(--radius-card)]">
              <Image
                src={right.src}
                alt={right.alt}
                fill
                className="object-cover object-center"
                sizes="(max-width:1024px) 100vw, 30vw"
              />
            </div>
            <p className="text-lg font-semibold text-[var(--color-ink)]">
              Terrains, maisons et appartements, à Dakar et en régions
            </p>
            <Link
              href="/acheter"
              className="mt-4 inline-flex items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand)] hover:bg-[var(--brand-hover)] px-5 py-2.5 text-sm font-medium text-[var(--on-brand)]"
            >
              Voir les biens à vendre →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

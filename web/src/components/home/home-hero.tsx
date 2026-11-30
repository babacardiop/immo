import Image from "next/image";
import { HomeSearch } from "@/components/home/home-search";
import { PHOTOS } from "@/lib/content/photos";

/** Hero photo + search sheet. */
export function HomeHero() {
  return (
    <section className="relative w-full overflow-hidden">
      <div className="relative h-[min(86vh,820px)] w-full min-h-[520px]">
        <Image
          src={PHOTOS.ouakamQuartierAerien.src}
          alt={PHOTOS.ouakamQuartierAerien.alt}
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/25 to-black/60" />

        <div className="relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col justify-end px-6 pb-48 pt-28 sm:pb-44">
          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <h1 className="max-w-xl font-[family-name:var(--font-brand-serif)] text-4xl font-semibold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
              Des biens au Sénégal, papiers vérifiés.
            </h1>
            <p className="max-w-md text-base leading-relaxed text-white/90 sm:text-lg">
              Terrains, maisons et appartements à Dakar et en régions. Chaque
              annonce à vendre affiche son type de titre, et un conseiller
              répond sur WhatsApp.
            </p>
          </div>
        </div>
      </div>

      <div className="relative z-20 -mt-32 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-t-[var(--radius-sheet)] rounded-b-[var(--radius-card)] bg-[var(--color-surface)] px-5 py-6 shadow-[0_20px_50px_rgba(15,15,9,0.12)] sm:px-8 sm:py-8">
          <h2 className="text-xl font-semibold text-[var(--color-ink)] sm:text-2xl">
            Que cherchez-vous ?
          </h2>
          <HomeSearch />
        </div>
      </div>
    </section>
  );
}

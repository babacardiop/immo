import Image from "next/image";
import Link from "next/link";
import { PHOTOS } from "@/lib/content/photos";

/** DS-10 discover map split — photo + pin chrome (FR) */
export function HomeDiscover() {
  return (
    <section className="bg-[var(--color-bg)] px-6 py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-[var(--color-surface)] shadow-sm">
          <Image
            src={PHOTOS.mamellesQuartier.src}
            alt={PHOTOS.mamellesQuartier.alt}
            fill
            className="object-cover object-center"
            sizes="(max-width:1024px) 100vw, 50vw"
          />
          <span className="absolute bottom-4 left-4 rounded-[var(--radius-md)] bg-white/95 px-3 py-1 text-xs font-medium text-[#10201a]">
            Ouakam · Dakar
          </span>
        </div>
        <div>
          <h2 className="font-[family-name:var(--font-brand-serif)] text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
            Cherchez par quartier, sur la carte
          </h2>
          <p className="mt-4 max-w-md text-[var(--color-muted)]">
            Filtrez par quartier, type de bien et type de titre. La carte du
            catalogue montre où se trouvent les annonces publiées.
          </p>
          <Link
            href="/acheter?view=map"
            className="mt-8 inline-flex rounded-[var(--radius-md)] bg-[var(--brand)] hover:bg-[var(--brand-hover)] px-5 py-2.5 text-sm font-medium text-[var(--on-brand)]"
          >
            Ouvrir la carte →
          </Link>
        </div>
      </div>
    </section>
  );
}

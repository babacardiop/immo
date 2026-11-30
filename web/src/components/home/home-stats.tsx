import { getHomeFacts } from "@/lib/content/home";
import { countPublishedByChannel } from "@/lib/listings/public-query";

/**
 * Facts row. Only true numbers: live listing counts from the DB plus rules
 * the publish gate enforces. No marketing figures until they can be sourced.
 */
export async function HomeStats() {
  let counts: { sale: number; rent: number } | null = null;
  try {
    counts = await countPublishedByChannel();
  } catch {
    counts = null;
  }

  const items = [
    ...(counts
      ? [
          { value: String(counts.sale), label: "Biens à vendre en ligne" },
          { value: String(counts.rent), label: "Biens à louer en ligne" },
        ]
      : []),
    ...getHomeFacts(),
  ];

  return (
    <section className="border-y border-[var(--color-steel)]/25 bg-[var(--color-surface)] px-6 py-14">
      <div
        className={`mx-auto grid max-w-6xl gap-8 sm:grid-cols-2 lg:gap-0 ${items.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-2"}`}
      >
        {items.map((s, i) => (
          <div
            key={s.label}
            className={`px-4 text-center ${i > 0 ? "lg:border-l lg:border-[var(--color-steel)]/25" : ""}`}
          >
            <p className="text-4xl font-semibold tracking-tight text-[var(--color-ink)]">
              {s.value}
            </p>
            <p className="mt-2 text-sm text-[var(--color-muted)]">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

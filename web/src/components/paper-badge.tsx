import type { PaperType } from "@prisma/client";
import { paperLabel } from "@/lib/listings/paper";

/** PaperBadge (design system): one colour per land title, text on-paper. */
const STYLES: Record<PaperType, string> = {
  TF: "bg-[var(--paper-tf)] text-[var(--on-paper)]",
  BAIL_EMPHYTEOTIQUE: "bg-[var(--paper-bail)] text-[var(--on-paper)]",
  BAIL_ORDINAIRE: "bg-[var(--paper-bail)] text-[var(--on-paper)]",
  DELIBERATION: "bg-[var(--paper-delib)] text-[var(--on-paper)]",
  OTHER:
    "border border-[var(--line-strong)] bg-[var(--surface-sunken)] text-[var(--ink)]",
};

export function PaperBadge({
  type,
}: {
  type: PaperType | null | undefined;
}) {
  if (!type) {
    return (
      <span className="inline-flex rounded-[var(--radius-sm)] border border-[var(--line-strong)] px-2 py-0.5 text-[13px] font-semibold text-[var(--ink-muted)]">
        Papier manquant
      </span>
    );
  }

  return (
    <span
      className={`inline-flex rounded-[var(--radius-sm)] px-2 py-0.5 text-[13px] font-semibold ${STYLES[type]}`}
    >
      {paperLabel(type)}
    </span>
  );
}

"use client";

import { useState } from "react";

const FIELD =
  "mt-1 w-full rounded-2xl border-0 bg-[var(--color-bg)] px-3 py-3.5 text-base text-[var(--color-ink)] sm:text-sm";

type Mode = "acheter" | "louer";

/** Hero search: submits a GET to /acheter or /louer with the catalogue's own params. */
export function HomeSearch() {
  const [mode, setMode] = useState<Mode>("acheter");

  return (
    <form action={`/${mode}`} method="get" className="mt-5">
      <div
        role="radiogroup"
        aria-label="Projet"
        className="inline-flex rounded-[var(--radius-pill)] bg-[var(--color-bg)] p-1"
      >
        {(["acheter", "louer"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mode === m}
            onClick={() => setMode(m)}
            className={`rounded-[var(--radius-pill)] px-5 py-2 text-sm font-semibold transition ${
              mode === m
                ? "bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-[var(--on-brand)]"
                : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
            }`}
          >
            {m === "acheter" ? "Acheter" : "Louer"}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto] lg:items-end">
        <label className="block text-xs font-medium text-[var(--color-muted)]">
          Type de bien
          <select name="propertyType" className={FIELD} defaultValue="">
            <option value="">Tous</option>
            <option value="LAND">Terrain</option>
            <option value="HOUSE">Maison</option>
            <option value="APARTMENT">Appartement</option>
            <option value="OFFICE">Bureau</option>
          </select>
        </label>
        <label className="block text-xs font-medium text-[var(--color-muted)]">
          Ville
          <input name="city" placeholder="Dakar, Mbour, Thiès…" className={FIELD} />
        </label>
        <label className="block text-xs font-medium text-[var(--color-muted)]">
          Quartier
          <input name="quartier" placeholder="Almadies, Mermoz…" className={FIELD} />
        </label>
        <label className="block text-xs font-medium text-[var(--color-muted)]">
          {mode === "louer" ? "Loyer max (FCFA / mois)" : "Budget max (FCFA)"}
          <input
            name="priceMax"
            type="number"
            inputMode="numeric"
            min={0}
            step={mode === "louer" ? 50000 : 1000000}
            placeholder={mode === "louer" ? "500 000" : "50 000 000"}
            className={FIELD}
          />
        </label>
        <button
          type="submit"
          className="rounded-[var(--radius-pill)] bg-[var(--brand)] hover:bg-[var(--brand-hover)] px-6 py-3.5 text-sm font-semibold text-[var(--on-brand)] hover:opacity-90"
        >
          Rechercher
        </button>
      </div>
    </form>
  );
}

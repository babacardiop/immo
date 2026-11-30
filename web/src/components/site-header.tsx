"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

/** SiteHeader (design system): every section visible, no "Plus" menu. */
export const NAV = [
  { href: "/acheter", label: "Acheter" },
  { href: "/louer", label: "Louer" },
  { href: "/outils", label: "Outils" },
  { href: "/guides", label: "Guides" },
  { href: "/agence", label: "Agence" },
  { href: "/contact", label: "Contact" },
] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

const LINK =
  "rounded-[var(--radius-md)] px-3 py-2 text-[15px] font-semibold text-[var(--ink)] hover:bg-[var(--surface-sunken)]";
const LINK_ACTIVE =
  "px-3 py-2 text-[15px] font-semibold text-[var(--brand)] shadow-[inset_0_-2px_0_var(--brand)]";

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  /* Agent back-office has its own sidebar shell */
  if (pathname.startsWith("/espace/agent")) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 sm:px-6">
      <div className="mx-auto flex max-w-6xl items-center gap-6">
        <BrandLogo priority />

        <nav className="hidden flex-1 items-center gap-1 lg:flex" aria-label="Principale">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={active ? LINK_ACTIVE : LINK}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Link
            href="/espace/connexion"
            className="hidden text-[15px] font-semibold text-[var(--brand)] hover:underline sm:inline"
          >
            Se connecter
          </Link>
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--line-strong)] text-[var(--ink)] lg:hidden"
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span className="flex flex-col gap-1.5" aria-hidden>
              <span className="block h-0.5 w-5 bg-current" />
              <span className="block h-0.5 w-5 bg-current" />
              <span className="block h-0.5 w-5 bg-current" />
            </span>
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[100] lg:hidden" role="dialog" aria-modal aria-label="Menu">
          <button
            type="button"
            className="absolute inset-0 bg-[var(--scrim)]"
            aria-label="Fermer"
            onClick={() => setMobileOpen(false)}
          />
          <nav
            className="absolute inset-y-0 right-0 flex w-[min(86vw,22rem)] flex-col bg-[var(--surface)] px-5 py-6 shadow-[var(--shadow-raised)]"
            aria-label="Mobile"
          >
            <button
              type="button"
              className="mb-4 self-end rounded-[var(--radius-md)] border border-[var(--line-strong)] px-3 py-1.5 text-sm font-semibold text-[var(--ink)]"
              onClick={() => setMobileOpen(false)}
            >
              Fermer
            </button>
            <ul className="flex flex-col gap-1">
              {NAV.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-[var(--radius-md)] px-4 py-3 text-base font-semibold ${
                        active
                          ? "bg-[var(--brand-soft)] text-[var(--on-brand-soft)]"
                          : "text-[var(--ink)] hover:bg-[var(--surface-sunken)]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link
              href="/espace/connexion"
              className="mt-auto inline-flex items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand)] px-5 py-3 text-sm font-semibold text-[var(--on-brand)]"
            >
              Se connecter
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

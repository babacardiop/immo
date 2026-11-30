"use client";

import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "@/components/wa-cta";
import { buildWhatsAppLink } from "@/lib/whatsapp";

/** Listing pages (/acheter/x, /louer/x) have their own sticky contact bar. */
const LISTING_DETAIL = /^\/(acheter|louer)\/[^/]+/;

export function StickyWa() {
  const pathname = usePathname() ?? "/";
  if (pathname.startsWith("/espace")) return null;
  if (LISTING_DETAIL.test(pathname)) return null;

  const href = buildWhatsAppLink({
    text: "Bonjour EverGreen, je souhaite être accompagné.",
  });
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 hover:opacity-95 sm:bottom-6 sm:right-6"
      aria-label="Contacter EverGreen sur WhatsApp"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}

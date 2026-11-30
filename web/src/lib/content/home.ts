import { MIN_PHOTOS_TO_PUBLISH } from "@/lib/listings/paper";

export type HomeStat = { value: string; label: string };

export type HomeFaqItem = { q: string; a: string };

/**
 * Facts enforced by the publish gate (see lib/listings/publish-gate.ts).
 * Never put unsourced marketing numbers here.
 */
export function getHomeFacts(): HomeStat[] {
  return [
    { value: "100 %", label: "Des ventes avec le type de titre affiché" },
    { value: `${MIN_PHOTOS_TO_PUBLISH}+`, label: "Photos minimum par annonce" },
  ];
}

export function getHomeFaq(): HomeFaqItem[] {
  return [
    {
      q: "Quels types de biens proposez-vous ?",
      a: "Terrains, maisons, appartements et bureaux — à vendre ou à louer — avec type de droit affiché sur chaque fiche vente.",
    },
    {
      q: "Comment savoir si un bien est un bon investissement ?",
      a: "On croise zone, papier, prix et votre usage. Les simulateurs et une visite accompagnée aident à trancher avant engagement.",
    },
    {
      q: "Faut-il un agent pour acheter au Sénégal ?",
      a: "Ce n’est pas obligatoire, mais un accompagnement réduit les risques sur titres, délais et négociation — surtout depuis l’étranger.",
    },
    {
      q: "Puis-je visiter avant d’acheter ?",
      a: "Oui. Contactez-nous sur WhatsApp ou via le formulaire : on organise une visite selon le stock publié.",
    },
    {
      q: "Que signifie la pastille papier ?",
      a: "Elle nomme le type de droit (titre foncier, bail, délibération…). Obligatoire sur nos annonces à vendre.",
    },
  ];
}


export function getHomeSectionOrder(): string[] {
  return [
    "hero",
    "story",
    "stats",
    "discover",
    "premier",
    "faq",
    "cta",
  ];
}

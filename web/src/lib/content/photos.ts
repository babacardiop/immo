/**
 * Openly licensed photos of Senegal (Wikimedia Commons), used until EverGreen
 * has its own shoots. Every entry keeps author + licence: CC BY / BY-SA require
 * credit, rendered on /credits-photos. Never add photos from other agencies' ads.
 */
export type SitePhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
};

export const PHOTOS = {
  ouakamQuartierAerien: {
    src: "/images/sn/ouakam-quartier-aerien.jpg",
    alt: "Vue aérienne d’un quartier résidentiel à Ouakam, Dakar",
    width: 1920,
    height: 1440,
    author: "Jeff Attaway from Abuja, Nigeria",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/deed.fr",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Ouakam-Cit%C3%A9_Assembl%C3%A9e_(2).jpg",
  },
  mermozRueVillas: {
    src: "/images/sn/mermoz-rue-villas.jpg",
    alt: "Rue bordée de villas blanches à Mermoz, Dakar",
    width: 1920,
    height: 1440,
    author: "Ji-Elle",
    license: "Public domain",
    licenseUrl: "",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:DakarMermoz.JPG",
  },
  dakarCornicheAerien: {
    src: "/images/sn/dakar-corniche-aerien.jpg",
    alt: "La corniche et la côte de Dakar vues du ciel",
    width: 1920,
    height: 1169,
    author: "Jeff Attaway from Abuja, Nigeria",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/deed.fr",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Dakar_Senegal_-_Looking_North_(5274051599).jpg",
  },
  mamellesQuartier: {
    src: "/images/sn/mamelles-quartier.jpg",
    alt: "Les Mamelles et les maisons de Ouakam, Dakar",
    width: 1920,
    height: 1440,
    author: "Jeff Attaway from Abuja, Nigeria",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/deed.fr",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Dakars_Mamelles_(5824544243).jpg",
  },
  chantierMermoz: {
    src: "/images/sn/chantier-mermoz.jpg",
    alt: "Immeuble en construction près de Mermoz, Dakar",
    width: 1920,
    height: 1440,
    author: "Tbo47",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.fr",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:20231210_chantier_pr%C3%A8s_de_Sipres_Mermoz_Dakar.jpg",
  },
  terrainsKeurMbaye: {
    src: "/images/sn/terrains-keur-mbaye.jpg",
    alt: "Terrains clôturés et maisons en construction à Keur Mbaye Diakhaté",
    width: 1920,
    height: 1282,
    author: "Deyonro23",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.fr",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Plusieurs_maison_en_construction_%C3%A0_keur_mbaye_diakhat%C3%A9.jpg",
  },
  baieMermoz: {
    src: "/images/sn/baie-mermoz.jpg",
    alt: "La baie de Mermoz et ses résidences, Dakar",
    width: 1920,
    height: 1440,
    author: "Tbo47",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.fr",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:20231210_Baie_de_Mermoz,_Dakar,_S%C3%A9n%C3%A9gal.jpg",
  },
  mermozFalaise: {
    src: "/images/sn/mermoz-falaise.jpg",
    alt: "Résidences sur la falaise de Mermoz, Dakar",
    width: 1920,
    height: 1446,
    author: "Tbo47",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.fr",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Quartier_Mermoz,_Dakar_S%C3%A9n%C3%A9gal_3.jpg",
  },
  pointeAlmadies: {
    src: "/images/sn/pointe-almadies.jpg",
    alt: "La pointe des Almadies vue du ciel, Dakar",
    width: 1920,
    height: 1435,
    author: "Jeff Attaway",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/deed.fr",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Pointe_des_Almadies_-_Senegal.jpg",
  },
  plageNgor: {
    src: "/images/sn/plage-ngor.jpg",
    alt: "La plage de Ngor et l’île de Ngor, Dakar",
    width: 1920,
    height: 786,
    author: "Tbo47",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.fr",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Plage_de_Ngor.jpg",
  },
  dakarCentreAerien: {
    src: "/images/sn/dakar-centre-aerien.jpg",
    alt: "Le centre de Dakar vu d’avion",
    width: 1920,
    height: 1440,
    author: "Ji-Elle",
    license: "Public domain",
    licenseUrl: "",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Dakar-Aerial1.jpg",
  },
  dakarSacreCoeurAerien: {
    src: "/images/sn/dakar-sacre-coeur-aerien.jpg",
    alt: "Quartiers de Sacré-Cœur et Mermoz vus d’avion",
    width: 1920,
    height: 1440,
    author: "Ji-Elle",
    license: "Public domain",
    licenseUrl: "",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Dakar-Aerial6.jpg",
  },
  dakarPointEAerien: {
    src: "/images/sn/dakar-point-e-aerien.jpg",
    alt: "Quartiers résidentiels arborés de Dakar vus d’avion",
    width: 1920,
    height: 1440,
    author: "Ji-Elle",
    license: "Public domain",
    licenseUrl: "",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Dakar-Aerial5.jpg",
  },
} as const satisfies Record<string, SitePhoto>;

export type PhotoKey = keyof typeof PHOTOS;

export function allPhotos(): SitePhoto[] {
  return Object.values(PHOTOS);
}

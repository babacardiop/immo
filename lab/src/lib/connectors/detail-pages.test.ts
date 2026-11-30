import { describe, expect, it } from "vitest";
import { parseAppartDetail } from "@/lib/connectors/appart-sn";
import { decodeEntities } from "@/lib/connectors/expat-dakar";
import { parseGreenAcresDetail } from "@/lib/connectors/green-acres";
import { parseImmoSenegalDetail } from "@/lib/connectors/immo-senegal";
import { parseImmoluxDetail } from "@/lib/connectors/immolux";
import { parsePaDetail } from "@/lib/connectors/pa-senegal";
import { detectAntiBot } from "@/lib/probe/analyze";

// Ad-page extracts (Nov 2026), trimmed to the parts the parsers read.

describe("appart.sn ad page", () => {
  const f = (k: string, v: string) => `<div class="listing-feature"><i class="fas fa-x"></i><span>${k}</span><strong>${v}</strong></div>`;
  const html = `<div class="listing-meta-strip"><span><i class="fas fa-camera"></i> 7 photos</span></div>
    <span>Mise en ligne le 06/08/2025 à 12:10:19</span>
    <div class="listing-feature-grid">${f("Surface", "120 m²")}${f("Localisation", "Dakar, Dakar, Yoff")}${f("Pièces", "4")}${f("Chambres", "3")}${f("Salles de bain", "Non renseigne")}${f("Contact", "Professionnel")}</div>
    <h2 class="listing-section-title">Description</h2>
    <div class="listing-description">Appartement F4 à louer <br />
Immeuble avec piscine</div>
    <a href="https://wa.me/221779811919?text=Bonjour">WhatsApp</a><a href="tel:+221779811919">Appeler</a>`;
  it("reads the feature grid, date, photos and the seller's number", () => {
    expect(parseAppartDetail(html)).toEqual({
      description: "Appartement F4 à louer\nImmeuble avec piscine",
      rooms: 4,
      bedrooms: 3,
      bathrooms: null,
      surfaceM2: 120,
      photoCount: 7,
      locationRaw: "Dakar, Dakar, Yoff",
      sellerPhone: "221779811919",
      postedAt: new Date("2025-08-06T12:10:19Z"),
      sellerName: "Professionnel",
    });
  });
});

describe("pa-senegal ad page", () => {
  const html = `<div class="sn-gallery"><img src="/photos/a.jpg"><img src="/photos/b.jpg"><img src="/photos/a.jpg"></div><!-- Fiche technique -->
    <div class="sn-specs__r"><span class="k">Ville</span><span class="v">Diass</span></div>
    <div class="sn-specs__r"><span class="k">Publiée le</span><span class="v">19/01/2023</span></div>
    <div class="sn-desc">
        <h3>Description</h3>
        Logement ou bien situé à Diass (Thi), présenté sur PA Sénégal. Déposée le 19/01/2023.<br />
<br />
Terrains jumelés de 300m2, 2 chambres possibles<br />
Parcelles 6&#48;2      </div>
    <span>Annonceur · <b>particulier</b></span>`;
  it("drops the boilerplate sentence, keeps date / town / private seller", () => {
    expect(parsePaDetail(html)).toEqual({
      description: "Terrains jumelés de 300m2, 2 chambres possibles\nParcelles 602",
      rooms: null,
      bedrooms: 2,
      bathrooms: null,
      surfaceM2: 300,
      photoCount: 2,
      locationRaw: "Diass",
      sellerPhone: null,
      postedAt: new Date("2023-01-19T00:00:00Z"),
      sellerName: null,
    });
  });
});

describe("green-acres ad page", () => {
  const tag = (size: string, k: string, v: string) =>
    `<span class="tag tag--composed tag--brand-minus-2 tag--${size}" title="${k}"><svg></svg><span class="tag__label">${v}</span></span>`;
  const html = `${tag("l", "Chambres", "4  chambres")}${tag("l", "Surface", "240 m&#xB2;")}${tag("l", "Terrain", "300 m&#xB2;")}
    <div class="gallery-container" data-photo-total="27"></div>
    <div class="description-text" dir="auto">Villa fonctionnelle &#xE0; Somone</div>
    <p class="assistant-contact-card__agent-name">Saly Immo Senegal</p>
    ${tag("m", "Chambres", "9 chambres")}`;
  it("reads the main (large) tags only", () => {
    expect(parseGreenAcresDetail(html)).toMatchObject({
      description: "Villa fonctionnelle à Somone",
      bedrooms: 4,
      surfaceM2: 240,
      photoCount: 27,
      sellerPhone: null,
      sellerName: "Saly Immo Senegal",
    });
  });
});

describe("immolux ad page", () => {
  const ld = {
    "@type": "RealEstateListing",
    name: "Villa neuve 3 chambres à vendre à Nguering",
    description: "Texte coupé…",
    datePosted: "2026-11-23T16:58:50+00:00",
    floorSize: { value: 190 },
    numberOfBedrooms: 3,
    image: ["a", "b"],
    address: { addressLocality: "Mbour", streetAddress: "Nguering Bambara" },
    offers: { price: 220000000, priceCurrency: "XOF", seller: { "@type": "RealEstateAgent", name: "Deuxia" } },
  };
  const dd = (k: string, v: string) => `<div><dt class="x"><svg></svg> ${k}</dt><dd class="mt-1">${v}</dd></div>`;
  const html = `<script type="application/ld+json">${JSON.stringify([ld])}</script>
    <a href="tel:+221775422420">+221 77 542 24 20</a>
    <dl>${dd("Salles de bain", "2")}${dd("Pièces", "—")}${dd("Localisation", "Nguering Bambara · Mbour")}</dl>
    <div class="immolux-prose mt-3 text-sm">Texte complet de l&#039;annonce</div>`;
  it("merges JSON-LD with the characteristics, never takes the switchboard number", () => {
    expect(parseImmoluxDetail(html)).toMatchObject({
      title: "Villa neuve 3 chambres à vendre à Nguering",
      transaction: "SALE",
      priceXof: 220_000_000n,
      description: "Texte complet de l'annonce",
      rooms: null,
      bedrooms: 3,
      bathrooms: 2,
      surfaceM2: 190,
      photoCount: 2,
      locationRaw: "Nguering Bambara, Mbour",
      sellerPhone: null,
      sellerName: "Deuxia",
    });
  });
});

describe("immo-senegal ad page", () => {
  const chip = (k: string, v: string) => `<li class="c-options__item c-options__item--${k} badge"> <i class="bi" aria-hidden="true"></i>${v}
            </li>`;
  const html = `<i class="bi bi-buildings text-primary me-1" aria-hidden="true"></i> <a href="/agences/deuxia" class="x">Deuxia</a>
    <ul>${chip("surface", "250 m² habitables")}${chip("chambres", "4 chambres")}</ul>
    <a href="#galerie" class="btn"><i class="bi bi-images me-1" aria-hidden="true"></i>15 photos </a>
    <p class="c-fiche__accroche lead">SALY — À LOUER</p>
    <div class="content cotinymce"> <p>Villa de haut standing, femme de m&eacute;nage incluse</p>
</div>
            </div>
    <ul>${chip("surface", "999 m²")}${chip("chambres", "9 ch.")}</ul>`;
  it("reads this ad's chips (not the similar ads') and decodes named entities", () => {
    expect(parseImmoSenegalDetail(html)).toEqual({
      description: "SALY — À LOUER\nVilla de haut standing, femme de ménage incluse",
      rooms: null,
      bedrooms: 4,
      bathrooms: null,
      surfaceM2: 250,
      photoCount: 15,
      locationRaw: null,
      sellerPhone: null,
      sellerName: "Deuxia",
    });
  });
});

describe("shared helpers", () => {
  it("decodes French named entities, leaves unknown ones", () => {
    expect(decodeEntities("&Agrave; l&rsquo;&eacute;tage &foo;")).toBe("À l’étage &foo;");
  });
  it("detects the AWS WAF human-verification page", () => {
    expect(detectAntiBot(405, new Headers(), "<title>Human Verification</title><script>window.awsWafCookieDomainList = [];</script>")).toBe("aws-waf");
  });
});

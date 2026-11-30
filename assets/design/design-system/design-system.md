# EverGreen — Design system (Direction A)

**Statut :** v3.0 — nov. 2026 · remplace la v2 (template Dribbble + maquettes IA, retirées)
**Source de vérité :** [EverGreen Design System](https://claude.ai/artifact/Vx21FF3naDs6vrBM71TrWk) (Claude Design) : tokens, 13 composants avec aperçus live, règles d'usage, logos, photos.
**Code :** `web/src/app/globals.css` est **généré** depuis `web/scripts/design/tokens.json` par `web/scripts/design/gen-globals-css.py`. Ne pas éditer les valeurs à la main.

---

## 0. Principes

| # | Règle |
| ---: | --- |
| 1 | La confiance avant le style : papier nommé sur chaque vente, vraies photos, un humain sur WhatsApp. |
| 2 | Aucune image IA, aucune photo d'annonce d'une autre agence. Photos libres de droits créditées sur `/credits-photos` en attendant les shootings. |
| 3 | Aucun chiffre non sourcé (pas de « 500+ clients »). Les compteurs viennent de la base. |
| 4 | 3 thèmes (`light` · `dark` · `green`), **mêmes noms de tokens**, chaque paire texte/fond ≥ 4.5:1 dans chaque thème. |
| 5 | Une seule couleur d'action : `brand`. WhatsApp a sa couleur, uniquement sur WhatsApp. |
| 6 | Copy FR Sénégal, sobre, au « vous ». Prix en entier : « 95 000 000 FCFA ». |

## 1. Tokens

| Famille | Tokens |
| --- | --- |
| Fonds | `bg` · `surface` · `surface-sunken` |
| Traits | `line` (décor) · `line-strong` (bordures de contrôles, 3:1) |
| Texte | `ink` · `ink-muted` |
| Marque | `brand` · `brand-hover` · `on-brand` · `brand-soft` · `on-brand-soft` · `focus-ring` |
| Papiers | `paper-tf` (vert) · `paper-bail` (bleu) · `paper-delib` (latérite) · `on-paper` |
| États | `danger` · `warning` |
| WhatsApp | `whatsapp` · `on-whatsapp` |
| Photo | `scrim` (texte blanc sur photo) |
| Espaces | `space-1` 4px … `space-9` 96px |
| Rayons | `radius-sm` 6 · `radius-md` 8 (boutons, champs) · `radius-lg` 12 (cartes, photos) · `radius-pill` (chips + bascule Acheter/Louer seulement) |
| Ombre | `shadow-raised` (feuille de recherche, barre de contact) |

Valeurs par thème : voir l'artifact (Colors) ou `web/scripts/design/tokens.json`.
Anciens noms `--color-*` : alias vers ces tokens dans `globals.css`, à supprimer au fil des refontes de composants.

## 2. Typographie

| Style | Police | Taille / interligne | Usage |
| --- | --- | --- | --- |
| `type-display` | Schibsted Grotesk 800 | 56 / 60 | Hero d'accueil, une fois par page |
| `type-h1` | Schibsted Grotesk 700 | 40 / 44 | Titres de page |
| `type-h2` | Schibsted Grotesk 700 | 30 / 36 | Sections |
| `type-h3` | Schibsted Grotesk 700 | 21 / 28 | Cartes, panneaux |
| `type-price-lg` / `type-price` | Schibsted Grotesk 700 | 34 / 20 | Prix (chiffres tabulaires) |
| `type-body-lg` / `type-body` | Source Sans 3 400 | 18 / 16 | Texte, champs (16px : pas de zoom iOS) |
| `type-small` · `type-label` · `type-caption` | Source Sans 3 | 14 · 14 (600) · 13 (600) | Méta, labels, badges. Jamais < 13px. |

## 3. Composants (dans l'artifact)

Button · WhatsAppButton · PaperBadge · StatusTag · Price · ListingCard · FactsGrid · VerifiedBlock · FilterChip · Field · SearchPanel · ContactBar · SiteHeader.

## 4. Pages, formulaires, états

Les specs métier restent dans `pages/`, `forms/`, `dashboards/`, `states/` (`screen.md`, `persona.md`, `INDEX.md`). Les anciennes images IA ont été retirées ; chaque écran sera redessiné en artboard Claude Design à partir des composants ci-dessus.

Ordre de refonte proposé : accueil → catalogue (liste + carte) → fiche (vente, location, terrain) → contact → simulateurs → espace agent.

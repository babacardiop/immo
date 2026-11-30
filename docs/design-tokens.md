# EverGreen — Design tokens

> **Direction A** (nov. 2026). Remplace l'ancienne palette reprise d'un template Dribbble.

- **Source de vérité :** [EverGreen Design System](https://claude.ai/artifact/Vx21FF3naDs6vrBM71TrWk) (Claude Design).
- **Fichier :** `web/scripts/design/tokens.json` (copie des tokens de l'artifact).
- **Génération :** `python web/scripts/design/gen-globals-css.py web/scripts/design/tokens.json web/src/app/globals.css`.
- **Règles d'usage :** [`assets/design/design-system/design-system.md`](../assets/design/design-system/design-system.md).

## Couleurs (thème clair)

| Token | Hex | Rôle |
| --- | --- | --- |
| `bg` | `#F6F8F6` | Fond de page |
| `surface` | `#FFFFFF` | Cartes, header, feuilles |
| `surface-sunken` | `#EEF2EF` | Champs, bandes alternées |
| `ink` | `#10201A` | Texte |
| `ink-muted` | `#4B5C54` | Texte secondaire |
| `brand` | `#1F5E3B` | Action principale, liens, focus, titre foncier |
| `paper-bail` | `#2B5A82` | Pastille Bail |
| `paper-delib` | `#A8401F` | Pastille Délibération (latérite) |
| `whatsapp` | `#25D366` | Boutons WhatsApp uniquement (texte `on-whatsapp`) |

Thèmes `dark` et `green` : mêmes noms, valeurs ajustées ; chaque paire texte/fond vérifiée ≥ 4.5:1.

## Typographie

Schibsted Grotesk (titres, prix) + Source Sans 3 (texte), via `next/font/google`.

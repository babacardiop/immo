# Brand — logo & thèmes

## Logo

| Asset | Fichier | Usage |
| --- | --- | --- |
| **Lockup complet** | `logo-full.png` | Nav, footer — **PNG transparent** (feuille + wordmark) |
| Lockup dark | `logo-full-on-dark.png` | Sur fond sombre — transparent |
| Lockup green | `logo-full-on-green.png` | Sur fond thème vert — transparent |
| **Favicon** | `favicon.png` / `icon-*.png` | **Uniquement l’icône feuille** (pas le wordmark) |

Règles :
1. Ne jamais séparer feuille et wordmark dans le lockup produit.
2. Favicon / app icon / PWA = feuille dans le cercle **seule**.
3. Clearspace ≈ hauteur de la feuille de chaque côté.
4. Pas de stretch · min-height nav ≈ 32–40px.

## Thèmes

Trois thèmes site (`data-theme` sur `<html>`) :

| Theme | `data-theme` | `bg` | `ink` | `brand` |
| --- | --- | --- | --- | --- |
| **Clair** | `light` (défaut) | `#F6F8F6` | `#10201A` | `#1F5E3B` |
| **Sombre** | `dark` | `#0E1512` | `#E8EFEA` | `#6FC08F` |
| **Vert** | `green` | `#0F2A1E` | `#F2F6F1` | `#8FD3A6` |

Palette complète et règles : [EverGreen Design System](https://claude.ai/artifact/Vx21FF3naDs6vrBM71TrWk) · [`../design-system.md`](../design-system.md).

Tokens runtime → `web/src/app/globals.css` (généré, voir `docs/design-tokens.md`).  
Toggle UI → header. Préférence `localStorage` key `eg-theme`.

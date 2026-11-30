# EverGreen Design System — arborescence

**Source de vérité visuelle :** [EverGreen Design System](https://claude.ai/artifact/Vx21FF3naDs6vrBM71TrWk) (Claude Design). Règles détaillées : [`design-system.md`](./design-system.md).

```
design-system/
├── design-system.md   # Contrat Direction A : tokens, type, composants
├── README.md          # (ce fichier)
├── brand/             # Logos PNG (clair, sombre, vert) + favicon, brand.md
├── dashboards/        # persona.md par rôle (agent, OD, GER, admin, client, proprio)
├── pages/             # screen.md par page (specs métier)
├── forms/             # screen.md par formulaire
└── states/            # empty · loading · error · success · gates
```

Les maquettes JPG générées par IA (186 fichiers) ont été retirées en nov. 2026 : pays, textes et composants incohérents, impossibles à maintenir. Les écrans seront redessinés en artboards Claude Design à partir des composants de l'artifact.

**Thèmes :** `light` · `dark` · `green` (`data-theme` sur `<html>`, préférence `localStorage` clé `eg-theme`). Mêmes tokens, valeurs par thème.

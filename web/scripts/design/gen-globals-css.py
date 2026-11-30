"""Generate web/src/app/globals.css from the EverGreen design system tokens.json."""
import json, sys

tokens_path, out_path = sys.argv[1], sys.argv[2]
t = json.load(open(tokens_path, encoding="utf-8"))
themes = [th["id"] for th in t["color"]["themes"]]


def val(tok, theme):
    v = tok["value"]
    v = v if isinstance(v, str) else v.get(theme, v[themes[0]])
    if v.startswith("{") and v.endswith("}"):
        return f"var(--{v[1:-1]})"
    return v


LEGACY = {  # old name -> DS token (kept until every component is restyled)
    "color-bg": "bg",
    "color-ink": "ink",
    "color-surface": "surface",
    "color-muted": "ink-muted",
    "color-steel": "line-strong",
    "color-border": "line",
    "color-sage": "brand-soft",
    "color-olive": "brand",
    "color-bronze": "paper-delib",
    "color-leaf": "brand",
    "color-leaf-bright": "brand-hover",
    "color-danger": "danger",
    "color-success": "brand",
}

lines = [
    "/* EverGreen — generated from the design system's tokens.json",
    "   (https://claude.ai/artifact/Vx21FF3naDs6vrBM71TrWk) by scripts/design/gen-globals-css.py.",
    "   Edit the tokens there, then regenerate. Do not hand-edit values here. */",
    '@import "tailwindcss";',
    "",
]
for i, th in enumerate(themes):
    sel = f':root,\n[data-theme="{th}"]' if i == 0 else f'[data-theme="{th}"]'
    lines.append(sel + " {")
    for tok in t["color"]["tokens"]:
        lines.append(f"  --{tok['name']}: {val(tok, th)};")
    for tok in t.get("shadow", {}).get("tokens", []):
        lines.append(f"  --{tok['name']}: {val(tok, th)};")
    lines.append("}")
    lines.append("")

lines.append(":root {")
for fam in ("spacing", "radius"):
    for tok in t[fam]["tokens"]:
        lines.append(f"  --{tok['name']}: {tok['value']};")
lines.append("  /* Legacy names, aliased to the design system. */")
for old, new in LEGACY.items():
    lines.append(f"  --{old}: var(--{new});")
lines += [
    "  --font-display: var(--font-eg-display);",
    "  --font-text: var(--font-eg-text);",
    "  --font-brand-serif: var(--font-eg-display);",
    "  --font-dm-sans: var(--font-eg-text);",
    "  --radius-card: var(--radius-lg);",
    "  --radius-sheet: var(--radius-lg);",
    "  --background: var(--bg);",
    "  --foreground: var(--ink);",
    "}",
    "",
    "@theme inline {",
    "  --color-background: var(--bg);",
    "  --color-foreground: var(--ink);",
]
for old in LEGACY:
    lines.append(f"  --{old}: var(--{old});")
for tok in t["color"]["tokens"]:
    lines.append(f"  --color-eg-{tok['name']}: var(--{tok['name']});")
lines += [
    "  --font-sans: var(--font-eg-text);",
    "  --font-display: var(--font-eg-display);",
    "  --font-mono: var(--font-geist-mono);",
    "}",
    "",
    "body {",
    "  background: var(--bg);",
    "  color: var(--ink);",
    "  font-family: var(--font-eg-text), system-ui, sans-serif;",
    "  transition: background-color 0.2s ease, color 0.2s ease;",
    "}",
    "",
    ":where(a, button, input, select, textarea, summary):focus-visible {",
    "  outline: 2px solid var(--focus-ring);",
    "  outline-offset: 2px;",
    "}",
    "",
]
open(out_path, "w", encoding="utf-8", newline="\n").write("\n".join(lines))
print("wrote", out_path)

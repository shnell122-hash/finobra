---
name: boldkit
description: >
  Neubrutalism component library for React and Vue 3 — bold, raw, beautiful.
  Forked from ANIBIT14/boldkit. Use for: installing BoldKit components, building
  neubrutalist UI with shadcn-compatible components, SVG shapes, and charts.
  Runtime source in .boldkit-skill/.
---

# BoldKit — FinObra

Provenance: forked from [ANIBIT14/boldkit](https://github.com/ANIBIT14/boldkit).
Runtime source in `.boldkit-skill/`. v3.3.9 · React 19 · Vue 3 · Tailwind v4.

## What it is

Neubrutalism component library built on shadcn/ui. 55+ components, 10 charts,
64 SVG shapes, 17 ASCII shapes. Available for React (Next.js) and Vue 3 (Nuxt).

Relevant for FinObra because its aesthetic — thick borders, flat colors, raw
geometry — aligns with the brutalist design system.

---

## Quick start

### Setup (one-time)

Add the `@boldkit` alias to your `components.json`:

```json
{
  "aliases": {
    "boldkit": "@/components/boldkit"
  }
}
```

### Install components (React)

```bash
npx shadcn@latest add @boldkit/button
npx shadcn@latest add @boldkit/button @boldkit/card @boldkit/input
npx shadcn@latest add @boldkit/shapes
npx shadcn@latest add @boldkit/styles   # CSS variables / theme
```

### Install components (Vue 3 / Nuxt)

```bash
npx shadcn-vue@latest add @boldkit/button
npx shadcn-vue@latest add @boldkit/shapes
npx shadcn-vue@latest add @boldkit/styles
```

---

## Component categories

| Category | Components |
|----------|-----------|
| Form | button, input, checkbox, radio, select, slider, switch, textarea |
| Layout | card, separator, sheet, dialog, drawer, popover, tooltip |
| Data | table, badge, progress, skeleton |
| Charts | bar, line, area, pie, donut, radar, scatter + more |
| Shapes | 64 SVG shapes — geometric, decorative, accent |
| ASCII Shapes | 17 ASCII art shapes for raw/brutalist aesthetics |
| Blocks | Hero, Feature Grid, Testimonials, Stats, CTA, Auth Forms, Settings, Invoice |

Full component list: see `.boldkit-skill/components-list.txt`

---

## FinObra integration rules

Apply BoldKit components inside the FinObra brutalist design system:

- Override `--radius` → `0` (no rounded corners in brutalist system)
- Override colors with FinObra palette: `#E5E5E5` concrete · `#1A1A1A` void · `#FF6B00` orange · `#001F3F` deep blue · `#00FF66` green
- Use BoldKit's `border` variant (thick 2–4px borders) over `ghost` or `outline`
- SVG shapes: prefer geometric primitives (square, diamond, cross) over decorative
- Charts: use flat fills only, match FinObra palette, no gradients

---

## Workflow

1. Identify the component needed from the category table above
2. Run `npx shadcn@latest add @boldkit/<component>`
3. Override theme tokens to match FinObra brutalist system
4. Verify no gradients, no rounded corners, thick strokes

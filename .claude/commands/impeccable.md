---
name: impeccable
description: >
  Frontend design quality system — 7 domain references, 23 commands, 27
  anti-pattern rules. Forked from pbakaus/impeccable (extends Anthropic's
  frontend-design skill). Runtime source in .impeccable-skill/.
  Use for: design audits, typography, color, motion, interaction, responsive,
  UX writing, polish, bold/quiet adjustments.
---

# Impeccable — FinObra

Provenance: forked from [pbakaus/impeccable](https://github.com/pbakaus/impeccable).
Runtime source in `.impeccable-skill/`. Extends Anthropic's frontend-design skill.

---

## 7 Domain References

Full reference files in `.impeccable-skill/references/`:

| Reference | Covers |
|-----------|--------|
| `typeset.md` | Type systems, font pairing, modular scales, OpenType |
| `colorize.md` | OKLCH, tinted neutrals, dark mode, accessibility |
| `layout.md` | Spacing systems, grids, visual hierarchy |
| `animate.md` | Easing curves, staggering, reduced motion |
| `interaction-design.md` | Forms, focus states, loading patterns |
| `adapt.md` | Mobile-first, fluid design, container queries |
| `brand.md` | Brand vs product register, token architecture |

---

## 23 Commands

Invoke as `/impeccable <command>`:

| Command | What it does |
|---------|--------------|
| `craft` | Full shape-then-build flow with visual iteration |
| `init` | Setup: gather design context, write PRODUCT.md + DESIGN.md |
| `shape` | Plan UX/UI before writing code |
| `critique` | UX design review: hierarchy, clarity, emotional resonance |
| `audit` | Technical quality: a11y, performance, responsive |
| `polish` | Final pass, design system alignment, shipping readiness |
| `bolder` | Amplify boring designs |
| `quieter` | Tone down overly bold designs |
| `distill` | Strip to essence |
| `delight` | Add micro-interactions and joy |
| `animate` | Motion design review and implementation |
| `colorize` | Color system audit and palette refinement |
| `typeset` | Typography audit and scale correction |
| `layout` | Spatial design review |
| `harden` | Accessibility and robustness pass |
| `optimize` | Performance audit |
| `onboard` | Onboarding flow design |
| `document` | Generate DESIGN.md from existing code |
| `extract` | Pull reusable components and tokens |
| `product` | Product UX review |
| `clarify` | Simplify confusing UI |
| `overdrive` | Maximum bold/impact mode |
| `codex` | Design token and variable audit |

---

## Anti-pattern detection

27 deterministic rules + 12 LLM critique rules. Key ones relevant to FinObra:

- No `Inter` for everything — use the FinObra type system (Inter 900i + JetBrains Mono)
- No purple-to-blue gradients — use flat palette fills only
- No cards nested in cards — use sectioning + borders
- No gray text on colored backgrounds — check contrast against `#E5E5E5` concrete
- No `border-radius > 0` in brutalist contexts

---

## FinObra design register

When running any impeccable command on FinObra files, apply these overrides:

```
brand: FinObra
style: brutalist-industrial
palette: #E5E5E5 · #1A1A1A · #FF6B00 · #001F3F · #00FF66
type-display: Inter 900 italic
type-mono: JetBrains Mono
radius: 0 (no rounding)
shadows: none (thick borders instead)
motion: utility-first (no decorative animation on frequent interactions)
```

---

## Quick use

```
/impeccable audit        → run technical quality checks on current HTML/CSS
/impeccable bolder       → amplify a component that feels too tame
/impeccable animate      → review motion implementation in FinObra animations
/impeccable polish       → pre-ship final design review
```

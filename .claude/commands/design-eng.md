---
name: design-eng
description: >
  UI polish, animation craft, and invisible design details — Emil Kowalski's
  design engineering philosophy. Forked from emilkowalski/skill.
  Use for: animation decisions, interaction polish, component feel, motion review.
  Runtime source in .design-eng-skill/SKILL.md.
---

# Design Engineering — FinObra

Provenance: forked from [emilkowalski/skill](https://github.com/emilkowalski/skill).
Runtime source in `.design-eng-skill/SKILL.md`.

Apply to FinObra's UI with the brutalist design system constraints layered on top:
thick strokes replace soft shadows, `#FF6B00` orange replaces standard brand colors.

---

## Core philosophy (from Emil Kowalski)

- **Taste is trained** — reverse-engineer what feels right, not just what works
- **Unseen details compound** — invisible correctness creates interfaces people love without knowing why
- **Beauty is leverage** — differentiator in a world where all software is "good enough"

---

## Animation decision framework

Before writing any animation code:

### 1. Should it animate?

| Frequency | Decision |
|-----------|----------|
| 100+ times/day (keyboard shortcuts, command palette) | No animation. Ever. |
| Tens of times/day (hover, list navigation) | Remove or drastically reduce |
| Occasional (modals, drawers, toasts) | Standard animation |
| Rare/first-time (onboarding, celebrations) | Can add delight |

**Never animate keyboard-initiated actions.**

### 2. What easing?

| Case | Easing |
|------|--------|
| Element entering | `ease-out` (starts fast → responsive) |
| Element exiting | `ease-in` (ends fast → snappy dismissal) |
| Moving/morphing on screen | `ease-in-out` |
| Spring physics (drawers, tooltips) | `spring(1, 200, 20, 0)` |

### 3. Duration guide

| Interaction | Duration |
|-------------|----------|
| Button press feedback | 80–120ms |
| Tooltip appear | 150ms |
| Modal/drawer open | 220–280ms |
| Page transition | 300ms max |

---

## UI review format

When reviewing UI code, output a markdown table:

| Before | After | Why |
|--------|-------|-----|
| `transition: all 300ms` | `transition: transform 200ms ease-out` | Specify exact properties |
| `transform: scale(0)` | `transform: scale(0.95); opacity: 0` | Nothing appears from nothing |
| `ease-in` on dropdown | `ease-out` custom curve | `ease-in` feels sluggish |
| No `:active` on button | `transform: scale(0.97)` on `:active` | Must feel responsive to press |

---

## FinObra-specific animation rules

Layered on top of Emil's philosophy:

- Orange sweep lines (`#FF6B00`): `ease-out`, 180–240ms entry
- Compliance stamps: `scale(0.85)→1` + slight rotate `−3°→0°`, `ease-out` 200ms
- Worker silhouettes: stagger entrance 40ms apart, `translateY(12px)→0`
- Data packet travel: `ease-in-out` along path, 600–900ms per segment
- Biometric scan: linear sweep (not eased) — scan lines don't decelerate
- Blueprint grid lines: progressive reveal left-to-right, `ease-out` 300ms stagger

---

## Full skill

Complete Emil Kowalski design engineering knowledge at `.design-eng-skill/SKILL.md`.

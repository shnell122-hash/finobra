# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All frontend commands run inside `finobra/`:

```bash
cd finobra
npm run dev       # dev server (all entry points)
npm run build     # production build → finobra/dist/
npm run preview   # preview built output locally
```

Deploy to the live server after building:

```bash
cd finobra
python3 deploy.py   # uploads dist/ to /var/www/catalogos/finobra/ via exec-lite
```

No linter or test suite is configured.

## Architecture

### Repo layout

```
FinObra/
├── finobra/              ← Vite + React 18 + TypeScript app (the frontend)
│   ├── src/
│   │   ├── design-system.ts      ← shared color/font tokens (brutalist-html pages)
│   │   ├── propuesta15/          ← latest proposal (React, versioned, see below)
│   │   ├── propuesta14/          ← frozen previous version
│   │   ├── estudio.ts / presentacion.ts / roadmap.ts / landing/ …
│   │   └── utils.ts
│   ├── vite.config.ts    ← multi-entry rollup: one HTML entry per page
│   ├── propuesta1.5.html ← Vite entry for React proposal
│   ├── estudio.html / presentacion.html / roadmap.html / …
│   └── deploy.py         ← base64 upload via exec-lite API
├── finobra-estudio.html  ← standalone brutalist-html page (no build step)
├── finobra-presentacion.html
├── ROADMAP.md            ← product/technical roadmap (read before making arch decisions)
└── finobraExecLite.md    ← exec-lite deploy API docs + token
```

### Multi-entry Vite build

`vite.config.ts` lists every HTML entry point under `build.rollupOptions.input`. Adding a new page requires:
1. Create `finobra/src/<name>/main.tsx` + root component with a **unique function name** (Rollup deduplicates by exported function name across chunks — two entry points sharing the same function name will collapse into a broken 200-byte bundle).
2. Add the HTML entry file in `finobra/`.
3. Register it in `vite.config.ts`.

### Proposal versioning

Each proposal version lives in its own directory (`propuesta11/` … `propuesta15/`). The pattern per version:

```
propuesta15/
├── tokens.ts          ← C (colors), F (fonts), st (shared inline styles)
├── types.ts           ← shared TypeScript interfaces
├── Propuesta15.tsx    ← root component — MUST have a unique function name
├── main.tsx           ← createRoot entry; imports Propuesta15 (not Propuesta11)
├── propuesta13.css    ← global reset + Google Fonts import + body background
├── data/
│   ├── phases.ts      ← PHASES array (PhaseData[]) — all 5 phase definitions
│   └── costs.ts       ← monthly cost tables + hardware CapEx
├── components/        ← Nav, Hero, PhaseCard, CostTable, CheckList, …
└── sections/          ← S01_Resumen … S09_ProximosPasos
```

Frozen versions are never edited. Create a new numbered directory for each revision.

### Design system

Two parallel systems exist:

| Used in | System |
|---------|--------|
| `propuesta*/`, `landing/`, `preview/` (React) | `propuesta15/tokens.ts` — `C`, `F`, `st` objects; inline styles only; no CSS classes |
| `finobra-estudio.html`, `finobra-presentacion.html` (standalone HTML) | `src/design-system.ts` + brutalist Tailwind conventions from `.claude/commands/brutalist-html.md` |

**Brutalist rules** (both systems): no border-radius, no box-shadow, no gradients; JetBrains Mono for data/labels; Cormorant Garamond for display/section titles; Inter 900i for the logo; colors from the `C` token map.

The FIN//OBRA logo: `Inter 900 italic`, `letter-spacing: -0.06em`, `//` in `C.orange`.

### Deploy pipeline

`deploy.py` chunks files as base64, sends them via `exec-lite` to `https://ia.vilarkptl.com/exec-lite`, and decodes them on the server with `openssl base64 -d -A`. The token and full API docs are in `finobraExecLite.md`. The exec-lite token must **never** be committed — use `FINOBRA_EXEC_TOKEN` env var instead (the file is already in the repo but treat it as documentation only).

### Live URLs (production)

```
https://ia.vilarkptl.com/finobra/propuesta1.5.html   ← current proposal
https://ia.vilarkptl.com/finobra/estudio.html
https://ia.vilarkptl.com/finobra/presentacion.html
https://ia.vilarkptl.com/finobra/roadmap.html
https://ia.vilarkptl.com/finobra/landing.html
```

### Product context (read ROADMAP.md for full detail)

FinObra is a compliance + payroll + fintech platform for the Mexican construction sector. The current work in this repo is the **client-facing proposal** to Construcciones Ramírez (Flor Ramírez), not the product itself. The proposal describes a 5-phase rollout:

- **Fase 0**: Setup in Ethos offices + CR data/compliance starts mid-phase (Kit 2 at CR offices, paid by Ethos)
- **Fase 1**: Consolidate CR offices (30 days stable, dashboard approved by Flor before any field hardware)
- **Fases 2–4**: Field kits deployed one obra at a time, each paid by CR, only after written approval

Hardware progression: Ethos → CR offices → obras (in that order, never skipped).

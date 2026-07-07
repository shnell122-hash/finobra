---
name: deploy
description: Despliega el frontend de FinObra a Cloudflare Pages (proyecto `finobra`, dominio finobra.shnell.mx). Buildea con base `/`, sube el `dist/` a la rama de producción `main` con wrangler y verifica en vivo. Úsalo cuando el usuario diga "despliega", "deploy", "sube a producción" o "publica FinObra".
---

# FinObra — Deploy a Cloudflare Pages

Publica `finobra/dist/` en el proyecto **Cloudflare Pages `finobra`** → dominio **`finobra.shnell.mx`**.

## Datos del proyecto (no son secretos)

| Dato | Valor |
|------|-------|
| Proyecto Pages | `finobra` |
| Dominio producción | `finobra.shnell.mx` (+ `finobra.pages.dev`) |
| **Production branch** | **`main`** |
| Account ID | `1f1f32da6e12d11e8a71f58a9faa4718` |
| Token (secreto) | `CLOUDFLARE_API_TOKEN` en Infisical, path `/`, env `prod` (klugger3.0 — el de más permisos) |

## ⚠️ Gotchas críticos (por esto fallan los deploys)

1. **`base` debe ser `/`, NO `/finobra/`.** El `vite.config.ts` del repo tiene `base: '/finobra/'` (herencia del host viejo exec-lite `ia.vilarkptl.com/finobra/`). Cloudflare Pages sirve desde la **raíz**, así que hay que buildear con **`--base=/`** o los assets apuntan a `/finobra/assets/` y caen en el fallback SPA (200 text/html = página en blanco).
2. **Producción = rama `main`.** `git push` a la rama de trabajo **NO** despliega a `finobra.shnell.mx` (a lo sumo crea un preview). El deploy real es un **upload directo con wrangler a `--branch=main`**.
3. **No commitees el token.** Se jala de Infisical o de `CLOUDFLARE_API_TOKEN` en env en runtime.

## Cómo desplegar

```bash
# Opción A — token ya en env:
export CLOUDFLARE_API_TOKEN=<token>
bash .claude/skills/deploy/deploy-cf.sh

# Opción B — jalar el token de Infisical (identity con lectura en path /):
export INFISICAL_CLIENT_ID=<id> INFISICAL_CLIENT_SECRET=<secret>
bash .claude/skills/deploy/deploy-cf.sh
```

El script:
1. `cd finobra` + `npm install` si falta `node_modules`.
2. `npx vite build --base=/` → `dist/` con assets en `/assets/`.
3. `npx wrangler pages deploy dist --project-name=finobra --branch=main --commit-dirty=true`.
4. Imprime la URL del deployment.

## Verificación (siempre, tras desplegar)

```bash
# La página nueva debe servir su bundle real (no el fallback SPA de ~520B):
curl -s -L https://finobra.shnell.mx/<ruta> | grep -oE '/assets/[a-z0-9-]+\.js'
# Y cada asset debe dar 200 application/javascript (no text/html):
curl -s -o /dev/null -w '%{http_code} %{content_type}\n' https://finobra.shnell.mx/assets/<bundle>.js
```

Rutas limpias (Pages quita `.html`): `/`, `/propuesta1.6`, `/estudio`, `/presentacion`, `/roadmap`, `/landing`, `/preview`.

## Registrar una página nueva antes de desplegar

Si agregas una página (p. ej. `propuesta1.7`):
1. Crea `finobra/src/propuestaNN/main.tsx` + componente con **nombre de función único** (Rollup deduplica por nombre → dos iguales colapsan en un bundle roto de ~200 B).
2. Crea el HTML de entrada `finobra/propuesta1.N.html`.
3. Regístralo en `finobra/vite.config.ts` (`build.rollupOptions.input`).
4. Corre este deploy y verifica que el bundle nuevo pese lo esperado (no ~200 B).

# FinObra — ROADMAP v2 (VERSIÓN VIGENTE)

> **Versión:** 2.0 · **Fecha:** Julio 2026
> **Status:** Este es el documento vigente — **seguir siempre esta versión**.
> `ROADMAP.md` (v1.0, mayo 2026) se conserva como referencia histórica de la visión de producto y negocio de largo plazo, pero **no se actualiza**. Cualquier decisión de ejecución debe basarse en este documento.

---

## Índice

1. [Resumen del momento actual](#1-resumen-del-momento-actual)
2. [Alcance activo: propuesta a Construcciones Ramírez](#2-alcance-activo-propuesta-a-construcciones-ramírez)
3. [Fases de rollout (vigente)](#3-fases-de-rollout-vigente)
4. [Arquitectura y stack (estado actual)](#4-arquitectura-y-stack-estado-actual)
5. [URLs en producción](#5-urls-en-producción)
6. [Relación con ROADMAP.md v1](#6-relación-con-roadmapmd-v1)
7. [Próximos pasos](#7-próximos-pasos)

---

## 1. Resumen del momento actual

El trabajo activo en este repositorio ya no es solo la visión de producto de largo plazo (cubierta en `ROADMAP.md` v1), sino la **propuesta cliente-facing** dirigida a Construcciones Ramírez (contacto: Flor Ramírez), que sirve como punto de entrada comercial y de validación del producto FinObra.

## 2. Alcance activo: propuesta a Construcciones Ramírez

El frontend (`finobra/`, Vite + React 18 + TypeScript) contiene las páginas de propuesta, estudio y presentación usadas para la negociación y el despliegue piloto con el cliente.

## 3. Fases de rollout (vigente)

| Fase | Descripción |
|---|---|
| **Fase 0** | Setup en oficinas de Ethos + inicio de datos/compliance de CR a media fase (Kit 2 en oficinas de CR, pagado por Ethos). |
| **Fase 1** | Consolidación de oficinas de CR (30 días estables, dashboard aprobado por Flor antes de cualquier hardware de campo). |
| **Fases 2–4** | Kits de campo desplegados obra por obra, cada uno pagado por CR, solo tras aprobación por escrito. |

**Regla de progresión de hardware:** Ethos → oficinas CR → obras, en ese orden, nunca se salta un paso.

## 4. Arquitectura y stack (estado actual)

- **Frontend:** Vite + React 18 + TypeScript, build multi-entrada (un HTML por página) definida en `vite.config.ts`.
- **Versionado de propuestas:** cada versión vive en su propio directorio (`propuesta11/` … `propuesta15/`); las versiones congeladas no se editan.
- **Deploy:** `finobra/deploy.py` sube `dist/` vía `exec-lite` a `https://ia.vilarkptl.com/exec-lite`; el token vive en `FINOBRA_EXEC_TOKEN` (nunca commitear el token real).
- **Sistemas de diseño:** brutalista, sin border-radius/box-shadow/gradientes; tokens compartidos en `propuesta15/tokens.ts` (React) y `src/design-system.ts` (HTML standalone).

Detalle completo de comandos y estructura de carpetas: ver `CLAUDE.md`.

## 5. URLs en producción

```
https://ia.vilarkptl.com/finobra/propuesta1.5.html   ← propuesta actual
https://ia.vilarkptl.com/finobra/estudio.html
https://ia.vilarkptl.com/finobra/presentacion.html
https://ia.vilarkptl.com/finobra/roadmap.html
https://ia.vilarkptl.com/finobra/landing.html
```

## 6. Relación con ROADMAP.md v1

`ROADMAP.md` (mayo 2026) sigue siendo la referencia de la tesis de negocio, validación de mercado, stack tecnológico definitivo de producto, árbol de agentes (MAS), modelo de ingresos y riesgos de largo plazo. **No se reemplaza ni se borra.** Este `ROADMAP-v2.md` es el documento operativo vigente para decisiones de ejecución día a día; ante cualquier conflicto entre ambos, **prevalece este documento (v2)**.

## 7. Próximos pasos

- Mantener `JOURNAL.md` actualizado con cada avance relevante.
- Actualizar este ROADMAP v2 conforme avancen las fases con Construcciones Ramírez.

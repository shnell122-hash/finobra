---
name: finobra-design
description: >
  Sistema de diseño completo de FinObra — tokens de color, tipografía, espaciado,
  estilos brutalist-industrial extraídos directamente de finobra-estudio.html.
  Usar en cualquier generación de UI, animaciones, componentes o código TypeScript/CSS.
  Se combina con /brutalist-html para HTML y con /cad para animaciones GIF/Manim.
---

# FinObra Design System

Extraído de `finobra-estudio.html` — fuente de verdad visual del proyecto.

---

## Paleta de colores

```typescript
// CSS custom properties → TypeScript / Motion Canvas / Three.js / Canvas2D
export const FINOBRA = {
  void:     '#020C1B',   // Fondo principal — azul marino casi negro
  blue:     '#001F3F',   // Azul profundo estructural
  mid:      '#0A1628',   // Azul medio para capas internas
  cream:    '#F7F4EF',   // Texto principal sobre fondos oscuros
  muted:    '#6B7C93',   // Texto secundario / labels
  orange:   '#FF6B00',   // Naranja seguridad — acento primario
  gold:     '#C9933A',   // Oro — acento secundario
  green:    '#00FF66',   // Verde compliance / validación
  red:      '#FF3B30',   // Rojo alerta
  border:   '#1A3050',   // Borde sutil sobre void
  border2:  '#2A4A70',   // Borde más visible
} as const;

// CSS (copy-paste ready)
:root {
  --void:     #020C1B;
  --blue:     #001F3F;
  --mid:      #0A1628;
  --cream:    #F7F4EF;
  --muted:    #6B7C93;
  --orange:   #FF6B00;
  --gold:     #C9933A;
  --green:    #00FF66;
  --red:      #FF3B30;
  --border:   #1A3050;
  --border-2: #2A4A70;
}
```

---

## Tipografía

```css
/* Google Fonts import */
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400;1,600;1,700&family=Inter+Tight:ital,wght@0,300;0,400;0,500;0,700;0,900;1,400&family=JetBrains+Mono:wght@300;400;700&display=swap');

--serif: 'Cormorant Garamond', Georgia, serif;   /* titulares display */
--sans:  'Inter Tight', 'Inter', sans-serif;     /* body, UI */
--mono:  'JetBrains Mono', monospace;            /* datos, labels, código */
```

### Roles tipográficos

| Rol | Fuente | Peso | Tracking | Uso |
|-----|--------|------|----------|-----|
| Display hero | Cormorant Garamond | 600–700 | -0.02em | Titular principal de sección |
| Display sub | Inter Tight | 900 italic | -0.01em | FINOBRA logo, H1 impacto |
| Section label | JetBrains Mono | 700 | 0.25–0.30em | Etiquetas superiores, ej. "// 01" |
| Body | Inter Tight | 300–400 | 0.03–0.05em | Párrafos de contenido |
| Data metric | JetBrains Mono | 700 | -0.01em | Números KPI grandes |
| Caption / meta | JetBrains Mono | 400 | 0.12–0.20em | Notas, unidades, fechas |

### Escala tipográfica (rem)

```
0.55rem  → micro labels (nav, meta secundario)
0.65rem  → captions compactos
0.75rem  → body pequeño
0.85rem  → body normal
1.0rem   → body cómodo
1.5rem   → subtítulo
2.0rem   → métrica grande
2.5rem   → H2 sección
3.0rem   → H1 sección
clamp(3rem,5vw,5rem)    → display sección
clamp(4rem,9vw,8rem)    → hero gigante
```

---

## Logo FINOBRA

```
FIN//OBRA
```

- Usa `Inter Tight 900 italic` o equivalente bold condensed
- El `//` puede ser `color: var(--orange)` sobre el resto en `var(--cream)`
- Versiones de tamaño:
  - **Micro** (nav): `font-size: 1.1rem; letter-spacing: 0.15em`
  - **Card**: `font-size: clamp(4rem,9vw,8rem); letter-spacing: -0.02em`
  - **Hero full**: `font-size: clamp(6rem,20vw,13rem)`

---

## Bordes y separadores

```css
border: 1px solid var(--border);    /* sutil, uso general */
border: 1px solid var(--border-2);  /* más visible, cards destacadas */
```

- No `border-radius` — estilo brutalista, ángulos rectos
- Separadores como líneas `<hr>` o `border-bottom` nunca como sombras
- No `box-shadow` — usar bordes explícitos en su lugar

---

## Animaciones CSS (del estudio)

```css
/* Reveal on scroll */
.fade-up {
  opacity: 0;
  transform: translateY(20px);
  transition: opacity 0.6s ease, transform 0.6s ease;
}
.fade-up.visible {
  opacity: 1;
  transform: translateY(0);
}

/* Scanline sweep (nav / hero) */
@keyframes scanline {
  from { left: -100%; }
  to   { left: 200%; }
}
.scanline { animation: scanline 2s ease-in-out infinite; }

/* Progress bar fill */
.bar-fill {
  transition: width 1.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

/* Nav link hover */
transition: color 0.2s;
```

### Easing recomendado (Motion Canvas / GSAP)

```
Entrada:   easeOutCubic     — 0.3–0.6s
Salida:    easeInCubic      — 0.2–0.4s
Morph/move: easeInOutSine   — 0.4–0.8s
Barras:    cubicBezier(0.25, 0.46, 0.45, 0.94)  — 1.2–1.6s
Stagger:   40–80ms entre elementos
```

---

## Cards y contenedores

```css
/* Card base */
.card {
  background: var(--mid);          /* azul medio sobre void */
  border: 1px solid var(--border);
  padding: 2rem;
  /* NO border-radius */
}

/* Card naranja (CTA) */
.card-orange {
  background: var(--orange);
  color: var(--void);
}

/* Card data metric */
.metric-card {
  border-right: 1px solid var(--border-2);
  padding: 1.75rem 2rem;
}
```

---

## Elementos de animación (usados en estudio)

| Elemento | Descripción |
|----------|-------------|
| `section-label` | JetBrains Mono 700, tracking 0.25em, naranja, UPPERCASE |
| `section-num` | Número `// 01` antes del label, color muted |
| `hero-metric` | Grid 4 columnas, borde derecho, dato + label debajo |
| `tam-bar` | Barra horizontal con fill animado, colores gold/orange/green |
| `scanline` | Línea blanca semi-transparente que barre el nav |
| `compliance-badge` | Mono 700, verde, border verde, padding compacto |
| `fade-up` | Reveal scroll con opacity+translateY |

---

## Reglas brutalistas absolutas

1. **Sin gradientes** — solo colores planos
2. **Sin border-radius** — todo en ángulo recto
3. **Sin box-shadow** — bordes explícitos en su lugar
4. **UPPERCASE** para labels, sección titles, datos críticos
5. **JetBrains Mono** para todo lo técnico/numérico
6. **Contraste mínimo** CREAM sobre VOID o VOID sobre ORANGE
7. **Espacio en blanco intencional** — no llenar, dejar respirar
8. **Sin iconos decorativos** — solo geometría y tipografía

---

## Uso en Motion Canvas (TypeScript)

```typescript
import {FINOBRA} from './design-system';

// Colores
fill={FINOBRA.orange}
stroke={FINOBRA.void}

// Texto
fontFamily={'JetBrains Mono'}
fontWeight={700}
fill={FINOBRA.cream}
letterSpacing={12}   // ~0.15em en px a 80px de font-size

// Easing (Motion Canvas)
import {easeOutCubic, easeInOutSine} from '@motion-canvas/core';
yield* rect().position.y(0, 0.5, easeOutCubic);
```

---

## Uso en CSS / HTML

```css
.label {
  font-family: var(--mono);
  font-weight: 700;
  color: var(--orange);
  letter-spacing: 0.25em;
  text-transform: uppercase;
  font-size: 0.65rem;
}

.section-title {
  font-family: var(--serif);
  font-weight: 600;
  color: var(--cream);
  letter-spacing: -0.01em;
}

.data-metric {
  font-family: var(--mono);
  font-weight: 700;
  color: var(--green);
  font-size: 2.5rem;
}
```

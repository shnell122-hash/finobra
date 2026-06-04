# FinObra Frontend — TypeScript Style System

Sistema de diseño y convenciones de código para todos los componentes TypeScript/React del proyecto FinObra. Fuente de verdad: `finobra/src/propuesta11/`.

---

## Estructura de archivos obligatoria (no monolitos)

```
src/<feature>/
  tokens.ts           ← design tokens (C, F, st)
  types.ts            ← interfaces y tipos TypeScript
  data/
    *.ts              ← datos puros, sin JSX
  components/
    ComponentName.tsx ← un componente por archivo, PascalCase
  sections/
    S##_Nombre.tsx    ← secciones numeradas
  FeatureName.tsx     ← composer puro: solo imports + JSX de layout
  main.tsx            ← entry point
  feature.css         ← solo reset global y @import de fuentes
```

**Regla absoluta:** ningún archivo .tsx supera ~120 líneas. Si lo hace, extrae un componente o mueve datos a `/data/`.

---

## Tokens — `tokens.ts`

```typescript
import { C, F, st } from '../tokens';
```

### Paleta de color (`C`)
```typescript
export const C = {
  void:    '#020C1B',  // fondo principal
  blue:    '#001F3F',  // fondo hero / cards
  mid:     '#0A1628',  // fondo secciones accent
  cream:   '#F7F4EF',  // texto principal
  muted:   '#6B7C93',  // texto secundario / labels
  orange:  '#FF6B00',  // acento primario
  gold:    '#C9933A',  // acento secundario
  green:   '#00FF66',  // compliance / aprobación
  red:     '#FF3B30',  // alerta
  border:  '#1A3050',  // borde sutil
  border2: '#2A4A70',  // borde visible
} as const;
```

### Tipografía (`F`)
```typescript
export const F = {
  serif: "'Cormorant Garamond', Georgia, serif",  // titulares display
  title: "'Inter', sans-serif",                    // números, logo
  mono:  "'JetBrains Mono', monospace",            // body, labels, datos
} as const;
```

### Estilos compartidos (`st`)
```typescript
export const st = {
  label: {       // etiqueta de sección: naranja, mono, 0.58rem
    fontFamily: F.mono, fontWeight: 700,
    fontSize: '0.58rem', letterSpacing: '0.25em',
    color: C.orange, textTransform: 'uppercase',
    marginBottom: '0.6rem',
  },
  muted: {       // texto de apoyo: gris, mono, 0.65rem
    fontFamily: F.mono, fontSize: '0.65rem',
    letterSpacing: '0.15em', color: C.muted,
    textTransform: 'uppercase',
  },
  sectionTitle: { // título de sección: serif italic, clamp
    fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic',
    fontSize: 'clamp(2rem, 4vw, 3rem)',
    letterSpacing: '-0.02em', lineHeight: 1,
    color: C.cream, marginBottom: '1.25rem',
  },
  body: {         // párrafo: mono, 0.82rem, color #8FA3BD
    fontFamily: F.mono, fontSize: '0.82rem',
    color: '#8FA3BD', lineHeight: 1.7, maxWidth: '66ch',
  },
  card: {         // tarjeta base: mid + border
    background: C.mid,
    border: `1px solid ${C.border}`,
    padding: '1.5rem',
  },
} as const;
```

---

## Tipos — `types.ts`

Siempre usar interfaces explícitas. Sin `any`. Sin types inline en JSX.

```typescript
// ✅ Correcto
interface PhaseData {
  id: string;
  title: string;
  items: CheckItem[];
  gates: ApprovalCriterion[];
  crRequirements: string[];
}

// ❌ Incorrecto: tipo inline en componente
function Card({ data }: { title: string; items: { text: string }[] }) { ... }
```

Exportar los tipos desde `types.ts`. Importarlos con `import type { ... }`.

---

## Componentes — convenciones

### Props siempre tipadas
```typescript
interface TagProps {
  children: React.ReactNode;
  color?: TagColor;  // tipos de unión nombrados, no string literal inline
}

export default function Tag({ children, color = 'orange' }: TagProps) { ... }
```

### Estilos inline — usar `React.CSSProperties`
Los estilos se definen inline con objetos TypeScript. No clases CSS salvo reset global.

```typescript
// ✅ Correcto
const style: React.CSSProperties = {
  fontFamily: F.mono,
  color: C.orange,
  textTransform: 'uppercase',
};

// ✅ También correcto: objeto inline directo en JSX
<div style={{ background: C.mid, border: `1px solid ${C.border}` }}>
```

### Compartir estilos entre componentes
Definir en `tokens.ts` como parte de `st`, no duplicar en cada componente:

```typescript
// tokens.ts
export const st = {
  card: { background: C.mid, border: `1px solid ${C.border}`, padding: '1.5rem' },
};

// En componente
import { st } from '../tokens';
<div style={{ ...st.card, borderLeft: `3px solid ${C.orange}` }}>
```

---

## Datos — `data/*.ts`

Los datos de contenido van en archivos `.ts` separados, sin JSX:

```typescript
// data/phases.ts
import type { PhaseData } from '../types';
export const PHASES: PhaseData[] = [ ... ];

// data/costs.ts
export const PHASE1_MONTHS: CostMonth[] = [ ... ];
export function fmtMXN(n: number): string {
  return '$' + n.toLocaleString('es-MX');
}
```

**No mezclar datos con presentación.** Si cambias el contenido de la propuesta, solo editas `data/`. Si cambias el estilo, solo editas `components/`.

---

## Secciones — `sections/S##_Nombre.tsx`

Cada sección es un componente autónomo que importa `SectionWrapper`:

```typescript
import SectionWrapper from '../components/SectionWrapper';
import { C, st } from '../tokens';

export default function S01_Resumen() {
  return (
    <SectionWrapper id="resumen">
      <div style={st.label}>// 01</div>
      <h2 style={st.sectionTitle}>
        Título<br /><span style={{ color: C.orange }}>Acento</span>
      </h2>
      {/* contenido */}
    </SectionWrapper>
  );
}
```

`SectionWrapper` acepta `id?` y `accent?: boolean`. Con `accent`, fondo cambia a `C.mid`.

---

## Composer — `FeatureName.tsx`

El archivo principal es solo composición. Sin lógica de negocio, sin estilos propios relevantes:

```typescript
// ✅ Correcto: composer puro
export default function Propuesta11() {
  const pbarRef = useRef<HTMLDivElement>(null);
  useEffect(() => { /* scroll progress */ }, []);
  return (
    <>
      <ProgressBar ref={pbarRef} />
      <Nav />
      <Hero />
      <S01_Resumen />
      {/* ... */}
    </>
  );
}
```

---

## CSS global — `feature.css`

Solo el reset y las fuentes. Todo lo demás inline:

```css
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600;1,700&family=Inter:ital,wght@0,900;1,900&family=JetBrains+Mono:wght@400;700&display=swap');

*, *::before, *::after { margin:0; padding:0; box-sizing:border-box; border-radius:0 !important; }
html { scroll-behavior: smooth; }
body { background:#020C1B; color:#F7F4EF; font-family:'JetBrains Mono',monospace; -webkit-font-smoothing:antialiased; }
```

---

## Patrones de componentes comunes

### Tag / chip de estado
```typescript
<span style={{
  fontFamily: F.mono, fontWeight: 700,
  fontSize: '0.58rem', letterSpacing: '0.18em',
  color: C.void, background: C.orange,
  padding: '0.2rem 0.65rem', textTransform: 'uppercase',
  display: 'inline-block',
}}>
  ETIQUETA
</span>
```

### Grilla de métricas (hero)
```typescript
<div style={{
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
  gap: '1px', background: C.border, border: `1px solid ${C.border}`,
}}>
  {METRICS.map((m, i) => (
    <div key={i} style={{ background: C.void, padding: '1.25rem 1.5rem' }}>
      <div style={{ fontFamily: F.title, fontWeight: 900, fontStyle: 'italic',
        fontSize: '1.7rem', color: C.green }}>
        {m.val}
      </div>
      <div style={{ fontFamily: F.mono, fontSize: '0.58rem', color: C.muted,
        textTransform: 'uppercase', letterSpacing: '0.15em', marginTop: '0.3rem' }}>
        {m.lab}
      </div>
    </div>
  ))}
</div>
```

### Card con borde de acento
```typescript
<div style={{ ...st.card, borderLeft: `3px solid ${C.orange}` }}>
  {/* contenido */}
</div>
```

### Bloque de aprobación (verde)
```typescript
<div style={{
  border: `1px solid ${C.border2}`, borderLeft: `3px solid ${C.green}`,
  background: 'rgba(0,255,102,0.04)', padding: '1rem 1.25rem',
}}>
  <div style={{ ...st.label, color: C.green }}>Criterios de aprobación</div>
  {/* lista */}
</div>
```

### Bloque de requerimientos (dorado)
```typescript
<div style={{
  border: `1px solid ${C.border2}`, borderLeft: `3px solid ${C.gold}`,
  background: 'rgba(201,147,58,0.04)', padding: '1rem 1.25rem',
}}>
  <div style={{ ...st.label, color: C.gold }}>Lo que necesitamos del cliente</div>
  {/* lista */}
</div>
```

### Logo FIN//OBRA
```typescript
// Tamaño nav (1.1rem)
<div style={{ fontFamily: F.title, fontWeight: 900, fontStyle: 'italic',
  fontSize: '1.1rem', letterSpacing: '-0.06em', color: C.cream }}>
  FIN<span style={{ color: C.orange }}>//</span>OBRA
</div>

// Tamaño hero (clamp)
<h1 style={{ fontFamily: F.serif, fontWeight: 700, fontStyle: 'italic',
  fontSize: 'clamp(3rem,8vw,6rem)', letterSpacing: '-0.03em', lineHeight: 0.9 }}>
  Sistema Integral<br /><span style={{ color: C.orange }}>FinObra</span>
</h1>
```

---

## Anti-patrones (nunca hacer)

| ❌ Anti-patrón | ✅ Correcto |
|---|---|
| Archivo .tsx de 400+ líneas | Extraer componentes/secciones |
| Colores hardcodeados `#FF6B00` | Usar `C.orange` de tokens |
| `border-radius` en cualquier valor > 0 | Siempre 0 (brutalismo) |
| Gradientes de color | Solo sólidos planos |
| `box-shadow` | Bordes explícitos |
| CSS en archivos `.css` salvo reset | Inline styles con `React.CSSProperties` |
| Datos mezclados con JSX | Mover a `data/*.ts` |
| Props sin tipar | Siempre interfaz explícita |
| `import React` sin usar | No necesario con JSX transform |

---

## Deploy

El deploy usa el método python3 base64 (openssl bloqueado en exec-lite):

```python
# Ver: /tmp/deploy_p11.py como referencia
# Proceso: local file → base64 → /tmp chunks via echo → python3 decode → /var/www
```

Archivos que necesitan upload tras cada build:
- `dist/propuesta1.1.html`
- `dist/assets/propuesta11-<HASH>.js`
- `dist/assets/propuesta11-<HASH>.css`
- Shared assets nuevos (verificar con `curl -o /dev/null -w "%{http_code}" URL`)

URL live: `https://ruby.lease/finobra/propuesta1.1.html`

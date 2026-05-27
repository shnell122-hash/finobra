# Brutalist HTML — Sistema de Diseño FinObra

Genera páginas HTML brutalistas, mobile-first, con scroll-triggered animations, Chart.js v4 lazy-init y el sistema visual exacto empleado en `finobra-estudio.html`.

---

## 1. Boilerplate `<head>`

```html
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><!-- TÍTULO --></title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,900;1,900&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
<script src="https://cdn.tailwindcss.com"></script>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
<script>
tailwind.config={theme:{extend:{colors:{brutal:{blue:'#001F3F',orange:'#FF6B00',concrete:'#E5E5E5',void:'#1A1A1A',green:'#00FF66'}},fontFamily:{title:['Inter','sans-serif'],mono:['JetBrains Mono','monospace']}}}}
</script>
```

---

## 2. Tokens de Color

| Token          | Hex       | Uso                              |
|----------------|-----------|----------------------------------|
| `brutal-orange`| `#FF6B00` | Acento, CTAs, logo `//`, bordes  |
| `brutal-blue`  | `#001F3F` | Fondos hero, tarjetas dark       |
| `brutal-concrete`| `#E5E5E5`| Fondo body, tarjetas ligeras     |
| `brutal-void`  | `#1A1A1A` | Todos los bordes (siempre 4px), texto |
| `brutal-green` | `#00FF66` | Indicadores positivos, KPIs      |

Tailwind utility exacta: `bg-[#FF6B00]`, `text-[#FF6B00]`, `border-[#1A1A1A]`, etc.

---

## 3. CSS Global (dentro de `<style>`)

```css
/* ── RESET RADICAL ─────────────────────────────────────── */
*{border-radius:0!important}
body{font-family:'JetBrains Mono',monospace;background:#E5E5E5;color:#1A1A1A}
.tracking-brutal{letter-spacing:-.06em}
.sharp-clip{clip-path:polygon(0 0,100% 0,100% 85%,93% 100%,0 100%)}

/* ── BARRA DE PROGRESO ──────────────────────────────────── */
#pbar{position:fixed;top:0;left:0;height:4px;width:0;background:#FF6B00;z-index:9999;transition:width .08s linear}

/* ── NAV ────────────────────────────────────────────────── */
nav{position:fixed;top:0;left:0;right:0;z-index:999;background:#001F3F;border-bottom:4px solid #1A1A1A}

/* ── SCROLL ANIMATIONS ──────────────────────────────────── */
.a-up{opacity:0;transform:translateY(40px);transition:opacity .8s cubic-bezier(.16,1,.3,1),transform .8s cubic-bezier(.16,1,.3,1)}
.a-up.in{opacity:1;transform:none}
.a-left{opacity:0;transform:translateX(-60px);transition:opacity .9s cubic-bezier(.16,1,.3,1),transform .9s cubic-bezier(.16,1,.3,1)}
.a-left.in{opacity:1;transform:none}
.a-right{opacity:0;transform:translateX(60px);transition:opacity .9s cubic-bezier(.16,1,.3,1),transform .9s cubic-bezier(.16,1,.3,1)}
.a-right.in{opacity:1;transform:none}
.a-scale{opacity:0;transform:scale(.9);transition:opacity .7s cubic-bezier(.16,1,.3,1),transform .7s cubic-bezier(.16,1,.3,1)}
.a-scale.in{opacity:1;transform:scale(1)}
.d1{transition-delay:.1s}.d2{transition-delay:.2s}.d3{transition-delay:.34s}.d4{transition-delay:.5s}.d5{transition-delay:.65s}

/* ── WORD REVEAL (letras desde abajo) ───────────────────── */
.wr .w{display:inline-block;overflow:hidden;vertical-align:bottom}
.wr .w s{display:inline-block;transform:translateY(110%);transition:transform .75s cubic-bezier(.16,1,.3,1);text-decoration:none}
.wr.in .w s{transform:none}
.wr .w:nth-child(2) s{transition-delay:.08s}
.wr .w:nth-child(3) s{transition-delay:.16s}
.wr .w:nth-child(4) s{transition-delay:.24s}
.wr .w:nth-child(5) s{transition-delay:.32s}

/* ── MARQUEE ────────────────────────────────────────────── */
@keyframes mq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.mq-inner{display:flex;animation:mq 28s linear infinite;white-space:nowrap}
.mq-wrap{overflow:hidden;background:#FF6B00;border-top:4px solid #1A1A1A;border-bottom:4px solid #1A1A1A}

/* ── SCANLINE ───────────────────────────────────────────── */
@keyframes scan{0%{top:-5%}100%{top:105%}}
.scanline{position:absolute;left:0;right:0;height:2px;background:rgba(0,255,102,.15);animation:scan 3s linear infinite;pointer-events:none}

/* ── BLINK CURSOR ───────────────────────────────────────── */
@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
.blink{animation:blink 1s step-end infinite}

/* ── TAGS ───────────────────────────────────────────────── */
.tag{background:#1A1A1A;color:#fff;font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;padding:2px 8px;display:inline-block;font-family:'JetBrains Mono',monospace}
.tag-orange{background:#FF6B00;color:#1A1A1A}
.tag-green{background:#00FF66;color:#1A1A1A}

/* ── TARJETAS ───────────────────────────────────────────── */
.card{border:4px solid #1A1A1A;background:#fff;padding:1.5rem}
.card-dark{border:4px solid #1A1A1A;background:#001F3F;color:#fff;padding:1.5rem}
.card-orange{border:4px solid #1A1A1A;background:#FF6B00;color:#1A1A1A;padding:1.5rem}
.card-concrete{border:4px solid #1A1A1A;background:#E5E5E5;padding:1.5rem}
.card-green{border:4px solid #1A1A1A;background:#00FF66;color:#1A1A1A;padding:1.5rem}

/* ── BOTÓN ──────────────────────────────────────────────── */
.btn{display:inline-block;border:4px solid #1A1A1A;background:#FF6B00;color:#1A1A1A;font-family:'JetBrains Mono',monospace;font-weight:700;letter-spacing:.05em;text-transform:uppercase;padding:.6rem 1.4rem;cursor:pointer;text-decoration:none}
.btn:hover{background:#1A1A1A;color:#FF6B00}

/* ── SECCIÓN ────────────────────────────────────────────── */
section{padding:5rem 0}

/* ── NOISE ──────────────────────────────────────────────── */
.noise-canvas{position:absolute;inset:0;opacity:.04;pointer-events:none}
#hero-noise{position:absolute;inset:0;opacity:.06;pointer-events:none;z-index:0}

/* ── RISK PILLS ─────────────────────────────────────────── */
.risk-low{background:#00FF66;color:#1A1A1A}
.risk-mid{background:#FF6B00;color:#1A1A1A}
.risk-high{background:#001F3F;color:#fff}
```

---

## 4. Logo FINOBRA — Exacto

### Navbar (pequeño)
```html
<div class="text-white font-title font-black italic tracking-brutal text-xl" style="font-family:'Inter',sans-serif;">
  FIN<span class="text-[#FF6B00]">//</span>OBRA
</div>
```

### Hero — Estudio de Mercado (`clamp(5rem,18vw,11rem)`)
```html
<div class="wr mb-4" id="hero-logo">
  <h1 class="font-black italic text-white tracking-brutal leading-none"
      style="font-family:'Inter',sans-serif;font-size:clamp(5rem,18vw,11rem);line-height:.9">
    <span class="w"><s>FIN</s></span><span class="w"><s style="color:#FF6B00">//</s></span><span class="w"><s>OBRA</s></span>
  </h1>
</div>
```

### Hero — Pitch Deck / Presentación (`clamp(6rem,20vw,13rem)`)
```html
<div class="wr mb-4" id="hero-logo">
  <h1 class="font-black italic text-white tracking-brutal leading-none"
      style="font-family:'Inter',sans-serif;font-size:clamp(6rem,20vw,13rem);line-height:.9">
    <span class="w"><s>FIN</s></span><span class="w"><s style="color:#FF6B00">//</s></span><span class="w"><s>OBRA</s></span>
  </h1>
</div>
```

### Hero — Roadmap (`clamp(4rem,16vw,10rem)`)
```html
<div class="wr mb-4" id="hero-logo">
  <h1 class="font-black italic text-white tracking-brutal leading-none"
      style="font-family:'Inter',sans-serif;font-size:clamp(4rem,16vw,10rem);line-height:.9">
    <span class="w"><s>FIN</s></span><span class="w"><s style="color:#FF6B00">//</s></span><span class="w"><s>OBRA</s></span>
  </h1>
</div>
```

**Reglas del logo:**
- `font-family: 'Inter', sans-serif` — siempre inline style, no clase Tailwind
- `font-weight: 900` vía `font-black`
- `font-style: italic` vía `italic`
- `text-transform: uppercase` vía `uppercase` o letras mayúsculas directamente
- `letter-spacing: -.06em` vía `.tracking-brutal`
- El separador `//` usa `<s style="color:#FF6B00">` — NUNCA serif/mono
- Para variantes estáticas (sin word-reveal): `style="font-family:'Inter',sans-serif;font-size:clamp(...)"` directamente en el `<div>`

---

## 5. Tipografía

| Rol               | Familia               | Peso / Estilo     | Uso                          |
|-------------------|-----------------------|-------------------|------------------------------|
| Display / Logo    | `Inter`               | 900, italic       | Titulares h1/h2, logo hero   |
| Body / Código     | `JetBrains Mono`      | 400 / 700         | Cuerpo, tags, labels, monos  |

Clases Tailwind:
- `.font-title` → Inter (configurado en tailwind.config)
- `.font-mono` → JetBrains Mono
- Para titulares de sección: `font-black italic tracking-brutal text-5xl md:text-7xl leading-none`
- Para subtítulos / datos: `font-black tracking-brutal text-3xl`
- Para cuerpo: `text-sm leading-relaxed font-mono`

---

## 6. Nav + Barra de Progreso

```html
<!-- BARRA PROGRESO -->
<div id="pbar"></div>

<!-- NAV -->
<nav class="px-6 py-3 flex items-center justify-between">
  <!-- Logo pequeño -->
  <div class="text-white font-title font-black italic tracking-brutal text-xl" style="font-family:'Inter',sans-serif;">
    FIN<span class="text-[#FF6B00]">//</span>OBRA
  </div>
  <!-- Links (ocultos en mobile) -->
  <div class="hidden md:flex gap-6 text-xs text-[#E5E5E5] font-mono uppercase tracking-widest">
    <a href="#s01" class="hover:text-[#FF6B00] transition-colors">Sección</a>
  </div>
  <!-- Tag de tipo de documento -->
  <div class="tag">ESTUDIO 2026</div>
</nav>
```

---

## 7. Hero Section

```html
<section id="hero" class="relative min-h-screen flex flex-col justify-center bg-[#001F3F] overflow-hidden border-b-4 border-[#1A1A1A]" style="padding-top:80px">
  <canvas id="hero-noise" class="noise-canvas"></canvas>
  <div class="scanline"></div>
  <div class="relative z-10 max-w-7xl mx-auto px-6 w-full">
    <!-- Tag de categoría -->
    <div class="mb-6">
      <div class="tag">CATEGORÍA // CONTEXTO // AÑO</div>
    </div>
    <!-- Logo word-reveal -->
    <div class="wr mb-4" id="hero-logo">
      <h1 class="font-black italic text-white tracking-brutal leading-none"
          style="font-family:'Inter',sans-serif;font-size:clamp(5rem,18vw,11rem);line-height:.9">
        <span class="w"><s>FIN</s></span><span class="w"><s style="color:#FF6B00">//</s></span><span class="w"><s>OBRA</s></span>
      </h1>
    </div>
    <!-- Subtítulo -->
    <p class="text-[#E5E5E5] text-lg md:text-2xl max-w-2xl mb-10 a-up d2" style="font-family:'JetBrains Mono',monospace">
      Subtítulo descriptivo
    </p>
    <!-- KPIs grid -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
      <div class="card-orange a-scale d1">
        <div class="tag mb-2">MÉTRICA</div>
        <div class="font-black text-3xl tracking-brutal" style="font-family:'Inter',sans-serif">
          <span class="kpi" data-target="2.1" data-dec="1">0</span>B
        </div>
        <div class="text-xs mt-1 font-mono">Descripción</div>
      </div>
      <!-- Más tarjetas KPI… -->
    </div>
    <a href="#s01" class="btn a-up d3">Ver Contenido ↓</a>
  </div>
</section>
```

---

## 8. Marquee

```html
<div class="mq-wrap py-3">
  <div class="mq-inner text-[#1A1A1A] font-black text-sm uppercase tracking-widest" style="font-family:'Inter',sans-serif">
    <!-- Duplicar todos los items para loop seamless -->
    <span class="px-8">TÉRMINO 1</span><span class="px-4">//</span>
    <span class="px-8">TÉRMINO 2</span><span class="px-4">//</span>
    <!-- … repetir idéntico el bloque completo … -->
    <span class="px-8">TÉRMINO 1</span><span class="px-4">//</span>
    <span class="px-8">TÉRMINO 2</span><span class="px-4">//</span>
  </div>
</div>
```

---

## 9. Secciones de Contenido

### Cabecera de sección (patrón estándar)
```html
<section id="sNN" class="max-w-7xl mx-auto px-6">
  <div class="mb-10 a-up">
    <div class="tag mb-3">NN / Nombre Sección</div>
    <h2 class="font-black italic tracking-brutal text-5xl md:text-7xl leading-none" style="font-family:'Inter',sans-serif">
      TÍTULO<br><span class="text-[#FF6B00]">ACENTO</span>
    </h2>
  </div>
  <!-- contenido -->
</section>
```

### Grid de tarjetas típico
```html
<div class="grid md:grid-cols-3 gap-6 mb-10">
  <div class="card a-left">
    <div class="tag mb-3">Etiqueta</div>
    <p class="text-sm leading-relaxed">Contenido con <strong>énfasis</strong>.</p>
  </div>
  <div class="card-dark a-up d2">
    <div class="tag tag-orange mb-3">Etiqueta</div>
    <p class="text-sm leading-relaxed text-[#E5E5E5]">Contenido.</p>
  </div>
  <div class="card-orange a-right">
    <div class="tag mb-3">Etiqueta</div>
    <p class="text-sm leading-relaxed">Contenido.</p>
  </div>
</div>
```

### Lista con `>` prefijo brutalista
```html
<ul class="text-sm text-[#E5E5E5] space-y-2 list-none">
  <li class="flex gap-2"><span class="text-[#FF6B00]">›</span> Ítem de lista</li>
  <li class="flex gap-2"><span class="text-[#FF6B00]">›</span> Ítem de lista</li>
</ul>
```

### Bloque de hallazgos clave
```html
<div class="border-4 border-[#1A1A1A] bg-[#1A1A1A] p-6 a-up">
  <div class="tag tag-orange mb-4">Hallazgos Clave</div>
  <div class="grid md:grid-cols-2 gap-4">
    <div class="flex gap-3 items-start">
      <span class="text-[#FF6B00] font-black text-xl" style="font-family:'Inter',sans-serif">01</span>
      <p class="text-[#E5E5E5] text-sm">Contenido del hallazgo con <strong class="text-white">énfasis blanco</strong>.</p>
    </div>
  </div>
</div>
```

### Tarjeta contenedor para gráfica
```html
<div class="card a-up">
  <div class="tag mb-4">Nombre Gráfica</div>
  <div class="relative" style="height:280px">
    <canvas id="chartNombre"></canvas>
  </div>
</div>
```

---

## 10. Chart.js v4 — Patrón Lazy-Init (scroll triggered)

**Regla fundamental:** cada chart se inicializa SOLO cuando entra al viewport.

```javascript
// ─── TEMPLATE: cualquier chart ───────────────────────────
(function(){
  let chart = null;
  const io = new IntersectionObserver(function(entries){
    if(!entries[0].isIntersecting || chart) return;
    const ctx = document.getElementById('chartNombre').getContext('2d');
    chart = new Chart(ctx, {
      type: 'bar', // 'line','radar','doughnut','bar'
      data: { /* … */ },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 1200, easing: 'easeOutQuart' },
        plugins: {
          legend: { labels: { font: { family: 'JetBrains Mono', size: 10 }, color: '#1A1A1A' } },
          tooltip: {
            backgroundColor: '#1A1A1A',
            titleColor: '#FF6B00',
            bodyColor: '#fff',
            borderColor: '#FF6B00',
            borderWidth: 1
          }
        },
        scales: {
          x: { grid: { color: 'rgba(0,0,0,.06)' }, ticks: { font: { family: 'JetBrains Mono', size: 9 } }, border: { color: '#1A1A1A', width: 2 } },
          y: { grid: { color: 'rgba(0,0,0,.06)' }, ticks: { font: { family: 'JetBrains Mono', size: 9 } }, border: { color: '#1A1A1A', width: 2 } }
        }
      }
    });
  }, { threshold: 0.3 });
  io.observe(document.getElementById('chartNombre'));
})();
```

### Chart: Barra Horizontal (TAM/SAM/SOM)
```javascript
chart = new Chart(ctx, {
  type: 'bar',
  data: {
    labels: ['TAM — Mercado Total', 'SAM — Alcanzable', 'SOM — Objetivo Año 3'],
    datasets: [{
      label: 'USD Millones',
      data: [2100, 480, 24],
      backgroundColor: ['#FF6B00', '#001F3F', '#00FF66'],
      borderColor: '#1A1A1A', borderWidth: 2
    }]
  },
  options: {
    indexAxis: 'y',
    responsive: true, maintainAspectRatio: false,
    animation: { duration: 1200, easing: 'easeOutQuart' },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1A1A1A', titleColor: '#FF6B00', bodyColor: '#fff', borderColor: '#FF6B00', borderWidth: 1,
        callbacks: { label: function(c){ return ' $' + c.raw.toLocaleString() + ' M USD'; } }
      }
    },
    scales: {
      x: { grid: { color: 'rgba(0,0,0,.08)' }, ticks: { font: { family: 'JetBrains Mono', size: 10 } }, border: { color: '#1A1A1A', width: 2 } },
      y: { grid: { display: false }, ticks: { font: { family: 'JetBrains Mono', size: 10 } }, border: { color: '#1A1A1A', width: 2 } }
    }
  }
});
```

### Chart: Línea Temporal (multi-serie, fill)
```javascript
chart = new Chart(ctx, {
  type: 'line',
  data: {
    labels: ['2022','2023','2024','2025','2026','2027','2028','2029','2030'],
    datasets: [
      { label: 'Serie A', data: [820,980,1150,1380,1620,1950,2240,2580,3100], borderColor: '#FF6B00', backgroundColor: 'rgba(255,107,0,.08)', borderWidth: 3, pointBackgroundColor: '#FF6B00', pointRadius: 4, tension: .4, fill: true },
      { label: 'Serie B', data: [120,180,260,360,480,640,820,1050,1320], borderColor: '#00FF66', backgroundColor: 'rgba(0,255,102,.06)', borderWidth: 2, pointBackgroundColor: '#00FF66', pointRadius: 4, tension: .4, fill: true }
    ]
  },
  options: {
    responsive: true, maintainAspectRatio: false,
    animation: { duration: 1400, easing: 'easeOutQuart' },
    plugins: {
      legend: { labels: { font: { family: 'JetBrains Mono', size: 10 }, color: '#1A1A1A' } },
      tooltip: { backgroundColor: '#1A1A1A', titleColor: '#FF6B00', bodyColor: '#fff', borderColor: '#FF6B00', borderWidth: 1 }
    },
    scales: {
      x: { grid: { color: 'rgba(0,0,0,.06)' }, ticks: { font: { family: 'JetBrains Mono', size: 9 } }, border: { color: '#1A1A1A', width: 2 } },
      y: { grid: { color: 'rgba(0,0,0,.06)' }, ticks: { font: { family: 'JetBrains Mono', size: 9 } }, border: { color: '#1A1A1A', width: 2 } }
    }
  }
});
```

### Chart: Radar (5 ejes, multi-dataset)
```javascript
chart = new Chart(ctx, {
  type: 'radar',
  data: {
    labels: ['Eje 1','Eje 2','Eje 3','Eje 4','Eje 5'],
    datasets: [
      { label: 'FinObra', data: [10,10,9,10,10], borderColor: '#FF6B00', backgroundColor: 'rgba(255,107,0,.18)', borderWidth: 3, pointBackgroundColor: '#FF6B00', pointRadius: 5 },
      { label: 'Competidor A', data: [3,2,6,1,2], borderColor: '#001F3F', backgroundColor: 'rgba(0,31,63,.1)', borderWidth: 2, pointBackgroundColor: '#001F3F', pointRadius: 3 },
      { label: 'Competidor B', data: [2,1,6,1,1], borderColor: '#888', backgroundColor: 'rgba(136,136,136,.08)', borderWidth: 2, pointBackgroundColor: '#888', pointRadius: 3 }
    ]
  },
  options: {
    responsive: true, maintainAspectRatio: false,
    animation: { duration: 1200, easing: 'easeOutQuart' },
    plugins: {
      legend: { labels: { font: { family: 'JetBrains Mono', size: 10 }, color: '#1A1A1A' } },
      tooltip: { backgroundColor: '#1A1A1A', titleColor: '#FF6B00', bodyColor: '#fff', borderColor: '#FF6B00', borderWidth: 1 }
    },
    scales: {
      r: {
        min: 0, max: 10,
        ticks: { display: false },
        grid: { color: 'rgba(0,0,0,.1)' },
        pointLabels: { font: { family: 'JetBrains Mono', size: 10 }, color: '#1A1A1A' }
      }
    }
  }
});
```

### Chart: Doughnut (segmentación)
```javascript
chart = new Chart(ctx, {
  type: 'doughnut',
  data: {
    labels: ['Segmento A','Segmento B','Segmento C','Otro'],
    datasets: [{
      data: [54, 21, 12, 13],
      backgroundColor: ['#FF6B00','#001F3F','#00FF66','#888'],
      borderColor: '#1A1A1A', borderWidth: 3
    }]
  },
  options: {
    responsive: true, maintainAspectRatio: false,
    animation: { duration: 1200, easing: 'easeOutQuart' },
    cutout: '55%',
    plugins: {
      legend: { position: 'bottom', labels: { font: { family: 'JetBrains Mono', size: 10 }, color: '#1A1A1A', padding: 12 } },
      tooltip: {
        backgroundColor: '#1A1A1A', titleColor: '#FF6B00', bodyColor: '#fff', borderColor: '#FF6B00', borderWidth: 1,
        callbacks: { label: function(c){ return ' ' + c.label + ': ' + c.raw + '%'; } }
      }
    }
  }
});
```

### Chart: Barras Apiladas (revenue streams)
```javascript
chart = new Chart(ctx, {
  type: 'bar',
  data: {
    labels: ['Q1','Q2','Q3','Q4','Q1 Y2','Q2 Y2','Q3 Y2','Q4 Y2','A3'],
    datasets: [
      { label: 'Stream 1', data: [40,80,150,250,380,520,680,850,1400], backgroundColor: '#FF6B00', borderColor: '#1A1A1A', borderWidth: 1 },
      { label: 'Stream 2', data: [0,30,80,160,280,420,560,720,1200], backgroundColor: '#001F3F', borderColor: '#1A1A1A', borderWidth: 1 },
      { label: 'Stream 3', data: [0,0,20,80,180,340,560,820,4200], backgroundColor: '#00FF66', borderColor: '#1A1A1A', borderWidth: 1 }
    ]
  },
  options: {
    responsive: true, maintainAspectRatio: false,
    animation: { duration: 1300, easing: 'easeOutQuart' },
    plugins: {
      legend: { labels: { font: { family: 'JetBrains Mono', size: 9 }, color: '#1A1A1A' } },
      tooltip: { backgroundColor: '#1A1A1A', titleColor: '#FF6B00', bodyColor: '#fff', borderColor: '#FF6B00', borderWidth: 1 }
    },
    scales: {
      x: { stacked: true, grid: { display: false }, ticks: { font: { family: 'JetBrains Mono', size: 8 } }, border: { color: '#1A1A1A', width: 2 } },
      y: { stacked: true, grid: { color: 'rgba(0,0,0,.06)' }, ticks: { font: { family: 'JetBrains Mono', size: 9 } }, border: { color: '#1A1A1A', width: 2 } }
    }
  }
});
```

### Chart: Barras + Línea en eje secundario (mixed)
```javascript
chart = new Chart(ctx, {
  type: 'bar',
  data: {
    labels: ['CDMX','MTY','GDL','PUE','TIJ','QRO'],
    datasets: [
      { label: 'Métrica Principal', data: [48,22,18,14,11,9], backgroundColor: ['#FF6B00','#001F3F','#001F3F','#888','#888','#888'], borderColor: '#1A1A1A', borderWidth: 2 },
      { label: 'Métrica Secundaria', data: [4200,1900,1600,1100,900,750], backgroundColor: 'rgba(0,255,102,.35)', borderColor: '#00FF66', borderWidth: 2, type: 'line', yAxisID: 'y2', tension: .4, pointBackgroundColor: '#00FF66', pointRadius: 4 }
    ]
  },
  options: {
    responsive: true, maintainAspectRatio: false,
    animation: { duration: 1200, easing: 'easeOutQuart' },
    plugins: {
      legend: { labels: { font: { family: 'JetBrains Mono', size: 9 }, color: '#1A1A1A' } },
      tooltip: { backgroundColor: '#1A1A1A', titleColor: '#FF6B00', bodyColor: '#fff', borderColor: '#FF6B00', borderWidth: 1 }
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { family: 'JetBrains Mono', size: 9 } }, border: { color: '#1A1A1A', width: 2 } },
      y: { grid: { color: 'rgba(0,0,0,.06)' }, ticks: { font: { family: 'JetBrains Mono', size: 9 } }, border: { color: '#1A1A1A', width: 2 } },
      y2: { position: 'right', grid: { display: false }, ticks: { font: { family: 'JetBrains Mono', size: 9 } }, border: { color: '#00FF66', width: 2 } }
    }
  }
});
```

---

## 11. JavaScript — Efectos Globales

```javascript
// ─── PROGRESS BAR ───────────────────────────────────────────
(function(){
  const bar = document.getElementById('pbar');
  window.addEventListener('scroll', function(){
    const h = document.documentElement;
    const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    bar.style.width = pct + '%';
  }, {passive:true});
})();

// ─── NOISE CANVAS ───────────────────────────────────────────
(function(){
  const canvas = document.getElementById('hero-noise');
  const ctx = canvas.getContext('2d');
  function resize(){ canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; }
  function drawNoise(){
    const id = ctx.createImageData(canvas.width, canvas.height);
    const d = id.data;
    for(let i = 0; i < d.length; i += 4){
      const v = Math.random() * 255 | 0;
      d[i] = d[i+1] = d[i+2] = v; d[i+3] = 255;
    }
    ctx.putImageData(id, 0, 0);
  }
  resize(); drawNoise();
  let t;
  window.addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(() => { resize(); drawNoise(); }, 200); });
})();

// ─── INTERSECTION OBSERVER (scroll animations) ──────────────
(function(){
  const io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting) e.target.classList.add('in');
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.a-up,.a-left,.a-right,.a-scale,.wr').forEach(function(el){
    io.observe(el);
  });
})();

// ─── KPI COUNTER ANIMATION ──────────────────────────────────
// HTML: <span class="kpi" data-target="2.1" data-dec="1">0</span>
(function(){
  const ios = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.target);
      const dec = parseInt(el.dataset.dec || '0');
      const dur = 1800;
      const start = performance.now();
      function tick(now){
        const p = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - p, 4);
        el.textContent = (target * ease).toFixed(dec);
        if(p < 1) requestAnimationFrame(tick);
        else el.textContent = target.toFixed(dec);
      }
      requestAnimationFrame(tick);
      ios.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.kpi').forEach(function(el){ ios.observe(el); });
})();
```

---

## 12. Footer Brutalista

```html
<footer class="border-t-4 border-[#1A1A1A] bg-[#1A1A1A] text-[#E5E5E5] px-6 py-8 mt-20">
  <div class="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-6">
    <div>
      <div class="font-black italic tracking-brutal text-2xl text-white mb-2" style="font-family:'Inter',sans-serif;">
        FIN<span class="text-[#FF6B00]">//</span>OBRA
      </div>
      <div class="text-xs text-[#888] font-mono">Descripción breve del documento</div>
    </div>
    <div class="text-xs font-mono text-[#888] text-right">
      <div>© 2026 FinObra</div>
      <div class="text-[#FF6B00] mt-1"><span class="blink">■</span> SISTEMA ACTIVO</div>
    </div>
  </div>
</footer>
```

---

## 13. Mobile-First Checklist

- Contenedor máximo: `max-w-7xl mx-auto px-6`
- Grids: `grid-cols-1` por defecto → `md:grid-cols-2` / `md:grid-cols-3`
- Texto hero: `clamp()` en font-size, nunca `text-9xl` fijo
- Nav links: `hidden md:flex`
- Canvas de gráficas: `style="height:280px"` en el wrapper `<div>` (no en el `<canvas>`)
- `maintainAspectRatio: false` en todas las Chart.js options

---

## 14. Patrones de Sharp-Clip

Solo usar en elementos hero de sección o banners destacados:

```html
<!-- Tarjeta con corte esquina ─────────────────────────────── -->
<div class="sharp-clip border-4 border-[#1A1A1A] bg-[#FF6B00] p-8">
  contenido destacado
</div>
```

---

## 15. Reglas Brutalistas (prohibiciones)

| ❌ NO                          | ✅ SÍ                              |
|--------------------------------|------------------------------------|
| `rounded-*` / `border-radius`  | Sin redondeo (`*{border-radius:0!important}`) |
| Sombras `shadow-*`             | Bordes `border-4 border-[#1A1A1A]` |
| Gradientes decorativos         | Colores planos del sistema         |
| Animaciones de opacidad solas  | Siempre paired con transform       |
| Múltiples fuentes              | Inter + JetBrains Mono únicamente  |
| Íconos externos (FontAwesome)  | Caracteres unicode `›`, `//`, `■`, `→` |
| `border-radius` en `<canvas>`  | Wrapper sin `rounded`, canvas raw  |

---

## 16. Estructura HTML Completa (shell mínimo)

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <!-- CDNs + Tailwind config (sección 1) -->
  <style>/* CSS global (sección 3) */</style>
</head>
<body class="bg-[#E5E5E5]">
  <div id="pbar"></div>
  <nav><!-- sección 6 --></nav>
  <section id="hero"><!-- sección 7 --></section>
  <div class="mq-wrap"><!-- sección 8 --></div>
  <section id="s01"><!-- contenido --></section>
  <!-- … más secciones … -->
  <footer><!-- sección 12 --></footer>
  <script>
    // Progreso + Noise + IntersectionObserver + KPI counters (sección 11)
    // Charts lazy-init (sección 10)
  </script>
</body>
</html>
```

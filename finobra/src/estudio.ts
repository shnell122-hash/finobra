import { Chart, registerables } from 'chart.js';
import { C, FONT, chartDefaults } from './design-system.js';
import { initProgressBar, initNoiseCanvas, initScrollReveal, initKpiCounters } from './utils.js';

Chart.register(...registerables);
Chart.defaults.font.family = FONT.mono;
Chart.defaults.font.size = 10;

initProgressBar();
initNoiseCanvas('hero-noise');
initScrollReveal();
initKpiCounters();

const tooltipDefaults = chartDefaults.tooltip;

function lazyChart(canvasId: string, factory: (ctx: CanvasRenderingContext2D) => void): void {
  const el = document.getElementById(canvasId);
  if (!el) return;
  let created = false;
  const io = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting || created) return;
    created = true;
    factory((el as HTMLCanvasElement).getContext('2d')!);
  }, { threshold: 0.3 });
  io.observe(el);
}

// TAM / SAM / SOM
lazyChart('chartTAM', (ctx) => {
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['TAM — Mercado Total', 'SAM — Alcanzable', 'SOM — Objetivo Año 3'],
      datasets: [{
        label: 'USD Millones',
        data: [2100, 480, 24],
        backgroundColor: [C.orange, C.blue, C.green],
        borderColor: C.void,
        borderWidth: 2,
      }],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1200, easing: 'easeOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: { ...tooltipDefaults, callbacks: { label: (c) => ' $' + (c.raw as number).toLocaleString() + ' M USD' } },
      },
      scales: {
        x: { grid: { color: 'rgba(0,0,0,.08)' }, ticks: { font: { family: FONT.mono, size: 10 } }, border: { color: C.void, width: 2 } },
        y: { grid: { display: false }, ticks: { font: { family: FONT.mono, size: 10 } }, border: { color: C.void, width: 2 } },
      },
    },
  });
});

// Market Growth
lazyChart('chartGrowth', (ctx) => {
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['2022', '2023', '2024', '2025', '2026', '2027', '2028', '2029', '2030'],
      datasets: [
        { label: 'Mercado Software (M USD)', data: [820, 980, 1150, 1380, 1620, 1950, 2240, 2580, 3100], borderColor: C.orange, backgroundColor: 'rgba(255,107,0,.08)', borderWidth: 3, pointBackgroundColor: C.orange, pointRadius: 4, tension: 0.4, fill: true },
        { label: 'Mercado Fintech Obra (M USD)', data: [120, 180, 260, 360, 480, 640, 820, 1050, 1320], borderColor: C.green, backgroundColor: 'rgba(0,255,102,.06)', borderWidth: 2, pointBackgroundColor: C.green, pointRadius: 4, tension: 0.4, fill: true },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1400, easing: 'easeOutQuart' },
      plugins: { legend: { labels: { font: { family: FONT.mono, size: 10 }, color: C.void } }, tooltip: tooltipDefaults },
      scales: {
        x: { grid: { color: 'rgba(0,0,0,.06)' }, ticks: { font: { family: FONT.mono, size: 9 } }, border: { color: C.void, width: 2 } },
        y: { grid: { color: 'rgba(0,0,0,.06)' }, ticks: { font: { family: FONT.mono, size: 9 } }, border: { color: C.void, width: 2 } },
      },
    },
  });
});

// Radar — Competencia
lazyChart('chartRadar', (ctx) => {
  new Chart(ctx, {
    type: 'radar',
    data: {
      labels: ['REPSE/SIROC', 'Biometría Obra', 'Nómina Constr.', 'Fintech Obrero', 'Vertical Constr.'],
      datasets: [
        { label: 'FinObra',      data: [10, 10, 9, 10, 10], borderColor: C.orange, backgroundColor: 'rgba(255,107,0,.18)', borderWidth: 3, pointBackgroundColor: C.orange, pointRadius: 5 },
        { label: 'SAP',          data: [3, 2, 6, 1, 2],     borderColor: C.blue,   backgroundColor: 'rgba(0,31,63,.1)',    borderWidth: 2, pointBackgroundColor: C.blue,   pointRadius: 3 },
        { label: 'Aspel/CONTPAQi', data: [2, 1, 6, 1, 1],  borderColor: C.grey,   backgroundColor: 'rgba(136,136,136,.08)', borderWidth: 2, pointBackgroundColor: C.grey, pointRadius: 3 },
        { label: 'Procore',      data: [1, 4, 1, 1, 7],     borderColor: C.green,  backgroundColor: 'rgba(0,255,102,.06)', borderWidth: 2, pointBackgroundColor: C.green, pointRadius: 3 },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1200, easing: 'easeOutQuart' },
      plugins: { legend: { labels: { font: { family: FONT.mono, size: 10 }, color: C.void } }, tooltip: tooltipDefaults },
      scales: { r: { min: 0, max: 10, ticks: { display: false }, grid: { color: 'rgba(0,0,0,.1)' }, pointLabels: { font: { family: FONT.mono, size: 10 }, color: C.void } } },
    },
  });
});

// Doughnut — Segmentos
lazyChart('chartDoughnut', (ctx) => {
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['PYMES Constructoras (SAM)', 'Grandes Constructoras (SAM)', 'Workers Fintech', 'No Alcanzable (Hoy)'],
      datasets: [{
        data: [54, 21, 12, 13],
        backgroundColor: [C.orange, C.blue, C.green, C.grey],
        borderColor: C.void,
        borderWidth: 3,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1200, easing: 'easeOutQuart' },
      cutout: '55%',
      plugins: {
        legend: { position: 'bottom', labels: { font: { family: FONT.mono, size: 10 }, color: C.void, padding: 12 } },
        tooltip: { ...tooltipDefaults, callbacks: { label: (c) => ' ' + c.label + ': ' + c.raw + '%' } },
      },
    },
  });
});

// Revenue (Stacked Bar)
lazyChart('chartRevenue', (ctx) => {
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Q1 2026', 'Q2 2026', 'Q3 2026', 'Q4 2026', 'Q1 2027', 'Q2 2027', 'Q3 2027', 'Q4 2027', '2028 A3'],
      datasets: [
        { label: 'SaaS Compliance', data: [40, 80, 150, 250, 380, 520, 680, 850, 1400], backgroundColor: C.orange, borderColor: C.void, borderWidth: 1 },
        { label: 'SaaS Nómina',     data: [0, 30, 80, 160, 280, 420, 560, 720, 1200],   backgroundColor: C.blue,   borderColor: C.void, borderWidth: 1 },
        { label: 'Fintech',          data: [0, 0, 20, 80, 180, 340, 560, 820, 4200],    backgroundColor: C.green,  borderColor: C.void, borderWidth: 1 },
        { label: 'Data/Services',    data: [0, 0, 0, 10, 30, 60, 100, 160, 1100],       backgroundColor: C.grey,   borderColor: C.void, borderWidth: 1 },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1300, easing: 'easeOutQuart' },
      plugins: { legend: { labels: { font: { family: FONT.mono, size: 9 }, color: C.void } }, tooltip: tooltipDefaults },
      scales: {
        x: { stacked: true, grid: { display: false }, ticks: { font: { family: FONT.mono, size: 8 } }, border: { color: C.void, width: 2 } },
        y: { stacked: true, grid: { color: 'rgba(0,0,0,.06)' }, ticks: { font: { family: FONT.mono, size: 9 } }, border: { color: C.void, width: 2 } },
      },
    },
  });
});

// Cities (Bar + Line)
lazyChart('chartCities', (ctx) => {
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['CDMX', 'MTY', 'GDL', 'PUE', 'TIJ', 'QRO', 'MRD', 'SLP', 'AGS', 'VER'],
      datasets: [
        {
          label: 'Obras Activas 2026 (miles)',
          data: [48, 22, 18, 14, 11, 9, 8, 7, 6, 5],
          backgroundColor: [C.orange, C.blue, C.blue, C.grey, C.grey, C.grey, C.grey, C.grey, C.grey, C.grey],
          borderColor: C.void,
          borderWidth: 2,
        },
        {
          label: 'Constructoras REPSE-elegibles',
          data: [4200, 1900, 1600, 1100, 900, 750, 680, 610, 540, 480],
          backgroundColor: 'rgba(0,255,102,.35)',
          borderColor: C.green,
          borderWidth: 2,
          type: 'line' as const,
          yAxisID: 'y2',
          tension: 0.4,
          pointBackgroundColor: C.green,
          pointRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1200, easing: 'easeOutQuart' },
      plugins: { legend: { labels: { font: { family: FONT.mono, size: 9 }, color: C.void } }, tooltip: tooltipDefaults },
      scales: {
        x: { grid: { display: false }, ticks: { font: { family: FONT.mono, size: 9 } }, border: { color: C.void, width: 2 } },
        y: { grid: { color: 'rgba(0,0,0,.06)' }, ticks: { font: { family: FONT.mono, size: 9 } }, border: { color: C.void, width: 2 }, title: { display: true, text: 'Obras (k)', font: { family: FONT.mono, size: 9 } } },
        y2: { position: 'right', grid: { display: false }, ticks: { font: { family: FONT.mono, size: 9 } }, border: { color: C.green, width: 2 }, title: { display: true, text: 'Empresas', font: { family: FONT.mono, size: 9 } } },
      },
    },
  });
});

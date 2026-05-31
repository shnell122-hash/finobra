import { Chart, registerables } from 'chart.js';
import { C, FONT } from './design-system.js';
import { initProgressBar, initNoiseCanvas, initScrollReveal } from './utils.js';

Chart.register(...registerables);
Chart.defaults.font.family = FONT.mono;
Chart.defaults.font.size = 10;
Chart.defaults.color = '#888';

initProgressBar();
initNoiseCanvas('nc', true);
initNoiseCanvas('nc2', true);

const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target as HTMLElement;
    if (el.classList.contains('bfill')) {
      setTimeout(() => { el.style.width = el.style.getPropertyValue('--w'); }, 120);
    } else if (el.tagName === 'CANVAS' && el.dataset['chartId']) {
      initChart(el.dataset['chartId']!, el as HTMLCanvasElement);
    } else {
      el.classList.add('in');
    }
    io.unobserve(el);
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.a-up,.a-left,.a-right,.a-scale,.bfill').forEach(el => io.observe(el));

const chartRegistry: Record<string, boolean> = {};

function registerChart(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  (el as HTMLElement).dataset['chartId'] = id;
  io.observe(el);
}

function initChart(id: string, el: HTMLCanvasElement): void {
  if (chartRegistry[id]) return;
  chartRegistry[id] = true;
  const ctx = el.getContext('2d')!;

  if (id === 'heroChart') {
    new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'],
        datasets: [
          { label: 'Compliance', data: [60,72,80,85,90,95,98,100], borderColor: C.green, backgroundColor: 'transparent', borderWidth: 2, pointRadius: 3, pointBackgroundColor: C.green, tension: 0.4 },
          { label: 'Biométrico', data: [55,68,75,82,88,92,96,98], borderColor: C.orange, backgroundColor: 'transparent', borderWidth: 2, pointRadius: 3, pointBackgroundColor: C.orange, tension: 0.4 },
        ],
      },
      options: {
        animation: { duration: 1400 },
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,.05)' }, ticks: { color: '#666' } },
          y: { grid: { color: 'rgba(255,255,255,.05)' }, ticks: { color: '#666' }, min: 40, max: 105 },
        },
      },
    });
  }

  if (id === 'probChart') {
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Multas IMSS', 'Horas perdidas', 'Sin banco'],
        datasets: [{ label: 'Impacto %', data: [85, 72, 72], backgroundColor: [C.orange, C.blue, C.green], borderColor: C.void, borderWidth: 2 }],
      },
      options: {
        animation: { duration: 1600 },
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => c.raw + '%' } } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,.06)' }, ticks: { color: '#aaa' } },
          y: { grid: { color: 'rgba(255,255,255,.06)' }, ticks: { color: '#aaa', callback: (v) => v + '%' }, max: 100 },
        },
      },
    });
  }

  if (id === 'leakChart') {
    const weeks = Array.from({ length: 52 }, (_, i) => 'S' + (i + 1));
    new Chart(ctx, {
      type: 'line',
      data: {
        labels: weeks,
        datasets: [{
          label: 'Pérdida acumulada MXN',
          data: weeks.map((_, i) => (i + 1) * 40000),
          borderColor: C.orange, backgroundColor: 'rgba(255,107,0,.15)', borderWidth: 2.5, fill: true, pointRadius: 0, tension: 0.3,
        }],
      },
      options: {
        animation: { duration: 2000 },
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => '$' + (c.raw as number).toLocaleString('es-MX') + ' MXN' } } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,.06)' }, ticks: { color: '#555', maxTicksLimit: 13 } },
          y: { grid: { color: 'rgba(255,255,255,.06)' }, ticks: { color: '#555', callback: (v) => '$' + ((v as number) / 1000) + 'K' } },
        },
      },
    });
  }

  if (id === 'radarChart') {
    new Chart(ctx, {
      type: 'radar',
      data: {
        labels: ['Biométrico', 'Compliance', 'Nómina', 'Fintech', 'STPS', 'Analytics'],
        datasets: [{ label: 'FinObra', data: [98,100,95,88,100,90], borderColor: C.orange, backgroundColor: 'rgba(255,107,0,.2)', borderWidth: 2, pointBackgroundColor: C.orange }],
      },
      options: {
        animation: { duration: 1600 },
        plugins: { legend: { display: false } },
        scales: { r: { grid: { color: 'rgba(255,255,255,.1)' }, ticks: { display: false }, pointLabels: { color: '#ccc', font: { size: 11 } }, min: 0, max: 100 } },
      },
    });
  }

  if (id === 'compRadar') {
    new Chart(ctx, {
      type: 'radar',
      data: {
        labels: ['Construcción\nEspecífico', 'Biométrico\nOffline', 'REPSE\nAutomático', 'Anticipo\nNómina', 'Precio\nPYME'],
        datasets: [
          { label: 'FinObra', data: [100,98,100,95,90], borderColor: C.orange, backgroundColor: 'rgba(255,107,0,.25)', borderWidth: 2.5, pointBackgroundColor: C.orange },
          { label: 'SAP',     data: [40,30,20,10,10],   borderColor: C.grey,   backgroundColor: 'rgba(136,136,136,.1)', borderWidth: 1.5, pointBackgroundColor: C.grey },
          { label: 'Aspel',   data: [30,20,30,5,80],    borderColor: '#444',   backgroundColor: 'rgba(68,68,68,.1)',    borderWidth: 1.5, pointBackgroundColor: '#444' },
          { label: 'Procore', data: [75,40,10,5,25],    borderColor: C.blue,   backgroundColor: 'rgba(0,31,63,.1)',    borderWidth: 1.5, pointBackgroundColor: C.blue },
        ],
      },
      options: {
        animation: { duration: 1800 },
        plugins: { legend: { position: 'bottom', labels: { color: '#aaa', boxWidth: 10, padding: 14 } } },
        scales: { r: { grid: { color: 'rgba(255,255,255,.08)' }, ticks: { display: false }, pointLabels: { color: '#bbb', font: { size: 9 } }, min: 0, max: 100 } },
      },
    });
  }

  if (id === 'marketBar') {
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['TAM', 'SAM', 'SOM'],
        datasets: [{ label: 'USD (M)', data: [2100, 480, 24], backgroundColor: [C.orange, C.blue, C.green], borderColor: C.void, borderWidth: 2 }],
      },
      options: {
        indexAxis: 'y',
        animation: { duration: 1600 },
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => '$' + (c.raw as number).toLocaleString() + 'M USD' } } },
        scales: {
          x: { grid: { color: 'rgba(0,0,0,.06)' }, ticks: { color: '#666', callback: (v) => '$' + v + 'M' } },
          y: { grid: { display: false }, ticks: { color: '#333', font: { weight: 'bold', size: 12 } } },
        },
      },
    });
  }

  if (id === 'growthChart') {
    new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['2022','2023','2024','2025','2026','2027','2028'],
        datasets: [{
          label: 'Software Construcción Global $B',
          data: [11.58, 12.4, 13.5, 14.8, 15.9, 16.8, 17.81],
          borderColor: C.orange, backgroundColor: 'rgba(255,107,0,.15)', borderWidth: 2.5, fill: true, tension: 0.4, pointBackgroundColor: C.orange, pointRadius: 4,
        }],
      },
      options: {
        animation: { duration: 1600 },
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => '$' + c.raw + 'B USD' } } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,.06)' }, ticks: { color: '#777' } },
          y: { grid: { color: 'rgba(255,255,255,.06)' }, ticks: { color: '#777', callback: (v) => '$' + v + 'B' }, min: 10 },
        },
      },
    });
  }

  if (id === 'donutChart') {
    new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['SaaS 70%', 'Fintech 20%', 'Hardware 10%'],
        datasets: [{ data: [70, 20, 10], backgroundColor: [C.orange, C.blue, C.green], borderColor: C.void, borderWidth: 3 }],
      },
      options: {
        animation: { duration: 1600 },
        cutout: '65%',
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => c.label as string } } },
      },
    });
  }

  if (id === 'pilotChart') {
    const weeks = Array.from({ length: 12 }, (_, i) => 'S' + (i + 1));
    new Chart(ctx, {
      type: 'line',
      data: {
        labels: weeks,
        datasets: [
          { label: 'Trabajadores', data: [120,210,330,420,510,580,650,700,740,790,820,847], borderColor: C.orange, backgroundColor: 'rgba(255,107,0,.12)', fill: true, borderWidth: 2, pointRadius: 3, tension: 0.4 },
          { label: 'Compliance %', data: [70,78,84,88,92,95,97,98,99,100,100,100], borderColor: C.green, backgroundColor: 'transparent', borderWidth: 2, pointRadius: 3, tension: 0.4 },
        ],
      },
      options: {
        animation: { duration: 1800 },
        plugins: { legend: { position: 'bottom', labels: { color: '#777', boxWidth: 10, padding: 12 } } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,.06)' }, ticks: { color: '#555' } },
          y: { grid: { color: 'rgba(255,255,255,.06)' }, ticks: { color: '#555' } },
        },
      },
    });
  }

  if (id === 'arrChart') {
    new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['M1','M3','M6','M9','M12','M15','M18','M21','M24','M27','M30','M33','M36'],
        datasets: [{
          label: 'ARR $M USD',
          data: [0.05, 0.15, 0.35, 0.6, 1.2, 2.1, 3.4, 4.8, 6.5, 10, 15, 20, 24],
          borderColor: C.green, backgroundColor: 'rgba(0,255,102,.1)', fill: true, borderWidth: 2.5, tension: 0.5, pointBackgroundColor: C.green, pointRadius: 4,
        }],
      },
      options: {
        animation: { duration: 2000 },
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => '$' + c.raw + 'M ARR' } } },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,.06)' }, ticks: { color: '#666' } },
          y: { grid: { color: 'rgba(255,255,255,.06)' }, ticks: { color: '#666', callback: (v) => '$' + v + 'M' }, min: 0 },
        },
      },
    });
  }

  const sparkConfigs: Record<string, { data: number[]; color: string }> = {
    spark1: { data: [60,72,81,78,85,88,92,95,98], color: C.blue },
    spark2: { data: [5,6,7,8,9,10,11,12,12], color: C.orange },
    spark3: { data: [2,3,4,5,6,8,9,10,12], color: C.green },
    spark4: { data: [100,300,600,900,1400,1800,2100,2400,3200], color: C.orange },
    spark5: { data: [50,60,70,75,82,88,92,98,100], color: C.void },
    spark6: { data: [1,2,3,5,8,12,18,28,42], color: C.green },
  };
  if (sparkConfigs[id]) {
    const cfg = sparkConfigs[id];
    new Chart(ctx, {
      type: 'line',
      data: {
        labels: cfg.data.map(() => ''),
        datasets: [{ data: cfg.data, borderColor: cfg.color, backgroundColor: cfg.color + '22', fill: true, borderWidth: 2, pointRadius: 0, tension: 0.5 }],
      },
      options: {
        animation: { duration: 1200 },
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: { x: { display: false }, y: { display: false } },
      },
    });
  }
}

['heroChart','probChart','leakChart','radarChart','compRadar','marketBar','growthChart','donutChart','pilotChart','arrChart','spark1','spark2','spark3','spark4','spark5','spark6'].forEach(registerChart);

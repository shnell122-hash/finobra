import { Chart, registerables } from 'chart.js';
import mermaid from 'mermaid';
import { C, FONT } from './design-system.js';
import { initProgressBar, initNoiseCanvas } from './utils.js';

Chart.register(...registerables);
Chart.defaults.font.family = FONT.mono;
Chart.defaults.font.size = 10;
Chart.defaults.color = '#888';

initProgressBar();
initNoiseCanvas('nc', true);
initNoiseCanvas('nc2', true);

mermaid.initialize({
  startOnLoad: true,
  theme: 'dark',
  themeVariables: {
    primaryColor: C.orange,
    primaryTextColor: C.concrete,
    primaryBorderColor: C.orange,
    lineColor: C.orange,
    secondaryColor: C.blue,
    tertiaryColor: C.void,
    fontSize: '12px',
  },
  flowchart: { curve: 'basis', padding: 12, htmlLabels: true },
});

const charts: Record<string, Chart> = {};

const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target as HTMLElement;
    el.classList.add('in');

    if (el.classList.contains('js-count')) {
      const target = parseFloat(el.dataset['t'] ?? '0');
      const suf = el.dataset['s'] ?? '';
      const dur = 1500;
      const start = performance.now();
      (function tick(now: number): void {
        const t = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - t, 3);
        const v = target * ease;
        el.textContent = (v < 10 ? v.toFixed(1) : Math.round(v)) + suf;
        if (t < 1) requestAnimationFrame(tick);
      })(performance.now());
    }

    const cid = el.id;
    if (cid && !charts[cid]) {
      if (cid === 'chartTimeline') initTimeline();
      else if (cid === 'chartWifi') initWifi();
      else if (cid === 'chartRevenue') initRevenue();
    }

    io.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.a-up,.a-left,.a-right,.a-scale,.js-count').forEach(el => io.observe(el));
document.querySelectorAll('#chartTimeline,#chartWifi,#chartRevenue').forEach(el => io.observe(el));

function initTimeline(): void {
  const el = document.getElementById('chartTimeline') as HTMLCanvasElement | null;
  if (!el) return;
  charts['chartTimeline'] = new Chart(el, {
    type: 'line',
    data: {
      labels: ['M1','M3','M6','M9','M12','M15','M18','M21','M24','M27','M30','M33','M36'],
      datasets: [
        { label: 'ARR Total (M USD)', data: [0.01,0.05,0.1,0.4,1.2,2.5,4,5.5,6.5,12,18,22,24], borderColor: C.orange, backgroundColor: 'rgba(255,107,0,.12)', fill: true, tension: 0.4, pointBackgroundColor: C.orange, pointRadius: 3, pointHoverRadius: 6 },
        { label: 'Clientes (obras)', data: [2,5,15,40,120,220,350,500,680,1100,1700,2200,2500], borderColor: C.green, backgroundColor: 'rgba(0,255,102,.08)', fill: true, tension: 0.4, pointBackgroundColor: C.green, pointRadius: 3, pointHoverRadius: 6, yAxisID: 'y2' },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 1800, easing: 'easeOutQuart' },
      interaction: { mode: 'index', intersect: false },
      plugins: { legend: { display: true }, tooltip: { backgroundColor: C.void, titleColor: '#fff', bodyColor: '#ccc', borderColor: C.orange, borderWidth: 1 } },
      scales: {
        y: { title: { display: true, text: 'ARR M USD' }, grid: { color: 'rgba(26,26,26,.08)' }, ticks: { callback: (v) => '$' + v + 'M' } },
        y2: { position: 'right', title: { display: true, text: 'Clientes' }, grid: { display: false }, ticks: { callback: (v) => v + '' } },
        x: { grid: { color: 'rgba(26,26,26,.08)' } },
      },
    },
  });
}

function initWifi(): void {
  const el = document.getElementById('chartWifi') as HTMLCanvasElement | null;
  if (!el) return;
  charts['chartWifi'] = new Chart(el, {
    type: 'bar',
    data: {
      labels: ['2024','2025','2026','2027','2028','2029','2030','2031','2032','2033'],
      datasets: [{ label: 'Mercado Wi-Fi Sensing (B USD)', data: [1.27,1.57,1.95,2.41,2.99,3.70,4.58,5.67,7.02,8.45], backgroundColor: [C.blue,C.blue,C.orange,C.orange,C.orange,C.orange,C.orange,C.orange,C.orange,C.green], borderColor: C.void, borderWidth: 2 }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 1400, easing: 'easeOutBounce' },
      plugins: { legend: { display: false }, tooltip: { backgroundColor: C.void, titleColor: '#fff', bodyColor: '#ccc', callbacks: { label: (c) => '$' + c.parsed.y + 'B USD' } } },
      scales: { y: { grid: { color: 'rgba(26,26,26,.08)' }, ticks: { callback: (v) => '$' + v + 'B' } }, x: { grid: { display: false } } },
    },
  });
}

function initRevenue(): void {
  const el = document.getElementById('chartRevenue') as HTMLCanvasElement | null;
  if (!el) return;
  charts['chartRevenue'] = new Chart(el, {
    type: 'bar',
    data: {
      labels: ['M6','M9','M12','M15','M18','M21','M24','M27','M30','M33','M36'],
      datasets: [
        { label: 'SaaS MRR', data: [80,150,840,1750,2800,3850,4550,5600,7000,8400,10500], backgroundColor: 'rgba(0,31,63,.8)', stack: 'rev' },
        { label: 'Fintech Spread', data: [0,0,120,500,1000,1400,1560,3200,5100,6300,7875], backgroundColor: 'rgba(255,107,0,.85)', stack: 'rev' },
        { label: 'Hardware + Data API', data: [0,0,60,250,400,550,390,1200,2400,3800,6125], backgroundColor: 'rgba(0,255,102,.75)', stack: 'rev' },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 1600, easing: 'easeOutQuart' },
      interaction: { mode: 'index', intersect: false },
      plugins: { legend: { display: true }, tooltip: { backgroundColor: C.void, titleColor: '#fff', bodyColor: '#ccc', borderColor: C.orange, borderWidth: 1, callbacks: { label: (c) => c.dataset.label + ': $' + c.parsed.y.toLocaleString() + ' K MXN' } } },
      scales: {
        x: { stacked: true, grid: { display: false } },
        y: { stacked: true, grid: { color: 'rgba(26,26,26,.08)' }, ticks: { callback: (v) => '$' + v + 'K' } },
      },
    },
  });
}

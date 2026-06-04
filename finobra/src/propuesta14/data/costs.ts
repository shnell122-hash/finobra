import type { CostMonth, PhaseCostSummary, CostLineItem } from '../types';

export const PHASE0_MONTHS: CostMonth[] = [
  { mes: 'Mes 1', honorarios: 28000, gastos: 7500 },
  { mes: 'Mes 2', honorarios: 32000, gastos: 5800 },
  { mes: 'Mes 3', honorarios: 36000, gastos: 6200 },
];

export const PHASE1_MONTHS: CostMonth[] = [
  { mes: 'Mes 4', honorarios: 28000, gastos: 4200 },
  { mes: 'Mes 5', honorarios: 30000, gastos: 4200 },
  { mes: 'Mes 6', honorarios: 32000, gastos: 4500 },
  { mes: 'Mes 7', honorarios: 34000, gastos: 4500 },
  { mes: 'Mes 8', honorarios: 36000, gastos: 4500 },
  { mes: 'Mes 9', honorarios: 38000, gastos: 4800 },
];

// One-time hardware investments (CapEx — not monthly)
export const HARDWARE_CAPEX: CostLineItem[] = [
  {
    concepto: 'Raspberry Pi + edge nodes + kit biométrico #1 (Fases 0–2)',
    monto: '$14,000–$22,000',
    pagador: 'CR',
    tipo: 'hardware',
    nota: 'Hardware de campo. Se prueba en Ethos en Fase 0, luego va a la primera obra.',
  },
  {
    concepto: 'Kit biométrico #2 + RuView (oficinas CR — Fase 1)',
    monto: '$14,000–$20,000',
    pagador: 'Ethos',
    tipo: 'hardware',
    nota: 'Ethos lo adquiere para instalar en oficinas de Flor. Incluido en el proyecto sin cargo adicional.',
  },
  {
    concepto: 'Kits adicionales — obras Fase 3 y Fase 4',
    monto: 'A cotizar por fase',
    pagador: 'CR',
    tipo: 'hardware',
    nota: 'Un kit por obra. CR los adquiere. Se cotizan al iniciar cada fase.',
  },
];

export const PHASE_SUMMARIES: PhaseCostSummary[] = [
  {
    phase: 'Fase 0',
    period: 'Meses 1–3',
    honorariosRange: '$28,000–$38,000 / mes',
    gastosNote: '$5,800–$7,500 / mes',
    status: 'detailed',
  },
  {
    phase: 'Fase 1',
    period: 'Meses 4–9',
    honorariosRange: '$28,000–$38,000 / mes',
    gastosNote: '$4,200–$4,800 / mes',
    status: 'detailed',
  },
  {
    phase: 'Fase 2',
    period: 'Meses 10–15 (aprox.)',
    honorariosRange: '$28,000–$38,000 / mes',
    gastosNote: 'A confirmar al iniciar la fase',
    status: 'estimate',
  },
  {
    phase: 'Fase 3',
    period: 'Meses 16–20 (aprox.)',
    honorariosRange: '$28,000–$38,000 / mes',
    gastosNote: 'A confirmar al iniciar la fase',
    status: 'estimate',
  },
  {
    phase: 'Fase 4',
    period: 'Meses 21–25 (aprox.)',
    honorariosRange: '$28,000–$38,000 / mes',
    gastosNote: 'A confirmar al iniciar la fase',
    status: 'estimate',
  },
];

export function fmtMXN(n: number): string {
  return '$' + n.toLocaleString('es-MX');
}

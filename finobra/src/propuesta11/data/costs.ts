import type { CostMonth, PhaseCostSummary } from '../types';

export const PHASE1_MONTHS: CostMonth[] = [
  { mes: 'Mes 3', honorarios: 28000, gastos: 4200 },
  { mes: 'Mes 4', honorarios: 30000, gastos: 4200 },
  { mes: 'Mes 5', honorarios: 32000, gastos: 4500 },
  { mes: 'Mes 6', honorarios: 34000, gastos: 4500 },
  { mes: 'Mes 7', honorarios: 36000, gastos: 4500 },
  { mes: 'Mes 8', honorarios: 38000, gastos: 4800 },
];

export const PHASE_SUMMARIES: PhaseCostSummary[] = [
  {
    phase: 'Fase 0',
    period: 'Meses 1–3 (flexible)',
    honorariosRange: '$0',
    gastosNote: 'Sin costo para CR',
    status: 'free',
  },
  {
    phase: 'Fase 1',
    period: 'Meses 4–9 (flexible)',
    honorariosRange: '$28,000–$38,000 / mes',
    gastosNote: '$4,200–$4,800 / mes estimado',
    status: 'detailed',
  },
  {
    phase: 'Fase 2',
    period: 'Meses 10–15 (aprox.)',
    honorariosRange: '~$36,000–$44,000 / mes',
    gastosNote: 'A cotizar al iniciar la fase',
    status: 'estimate',
  },
  {
    phase: 'Fase 3',
    period: 'Meses 16–20 (aprox.)',
    honorariosRange: '~$38,000–$45,000 / mes',
    gastosNote: 'A cotizar al iniciar la fase',
    status: 'estimate',
  },
  {
    phase: 'Fase 4',
    period: 'Meses 21–25 (aprox.)',
    honorariosRange: '~$40,000–$48,000 / mes',
    gastosNote: 'A cotizar al iniciar la fase',
    status: 'estimate',
  },
];

export function fmtMXN(n: number): string {
  return '$' + n.toLocaleString('es-MX');
}

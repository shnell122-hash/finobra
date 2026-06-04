import type { CostMonth, PhaseCostSummary, CostLineItem } from '../types';

export const PHASE1_MONTHS: CostMonth[] = [
  { mes: 'Mes 3', honorarios: 28000, gastos: 4200 },
  { mes: 'Mes 4', honorarios: 30000, gastos: 4200 },
  { mes: 'Mes 5', honorarios: 32000, gastos: 4500 },
  { mes: 'Mes 6', honorarios: 34000, gastos: 4500 },
  { mes: 'Mes 7', honorarios: 36000, gastos: 4500 },
  { mes: 'Mes 8', honorarios: 38000, gastos: 4800 },
];

export const PHASE0_BUDGET: CostLineItem[] = [
  {
    concepto: 'Kit biométrico #1 + WiFi sensing (instalado en Ethos)',
    monto: '$15,000–$20,000',
    pagador: 'CR',
    tipo: 'hardware',
    nota: 'CR lo adquiere y lo prueba en Ethos. Queda en propiedad de CR al terminar la fase.',
  },
  {
    concepto: 'Desarrollo del sistema (meses 1–3)',
    monto: 'Sin cargo',
    pagador: 'Ethos',
    tipo: 'honorarios',
    nota: 'Inversión de Ethos. No se factura a CR en esta fase.',
  },
  {
    concepto: 'Mesas de trabajo (1–2 por mes)',
    monto: 'Sin cargo',
    pagador: 'Ethos',
    tipo: 'honorarios',
    nota: 'Incluido en la inversión de Ethos.',
  },
  {
    concepto: 'Kit biométrico #2 + WiFi sensing (para oficinas administrativas CR)',
    monto: '$18,000–$24,000',
    pagador: 'Ethos',
    tipo: 'hardware',
    nota: 'Ethos lo adquiere para instalarlo en oficinas de Flor en Fase 1. Absorbido en el proyecto.',
  },
];

export const PHASE_SUMMARIES: PhaseCostSummary[] = [
  {
    phase: 'Fase 0',
    period: 'Meses 1–3 (flexible)',
    honorariosRange: '$0 honorarios',
    gastosNote: 'CR: kit hardware ~$15K–$20K · Ethos absorbe desarrollo',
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

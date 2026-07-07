// Modelo de precio v1.6 — iguala fija acordada con Construcciones Ramírez.
// La propuesta original partía de un rango $28,000–$38,000 / mes; se cerró en
// una base de $23,000 (IVA incluido) + $2,500 fijo de IA/LLM = $25,500 / mes.

export interface MonthlyLine {
  label: string;
  monto: string;
  nota: string;
  kind: 'iguala' | 'ia' | 'total';
}

export const MONTHLY_BASE: MonthlyLine[] = [
  {
    label: 'Iguala mensual (honorarios)',
    monto: '$23,000',
    nota: 'IVA incluido · base acordada con CR (partió de $28K–$38K)',
    kind: 'iguala',
  },
  {
    label: 'Servicios de IA / LLM',
    monto: '$2,500',
    nota: 'Fijo mensual · modelos de IA, inferencia y notebooks (Jupyter)',
    kind: 'ia',
  },
  {
    label: 'Base mensual total',
    monto: '$25,500',
    nota: 'IVA incluido · antes de hardware variable',
    kind: 'total',
  },
];

export interface HardwareItem {
  concepto: string;
  monto: string;
  nota: string;
}

// Gastos variables — hardware, se cotiza y adquiere por fase (CR lo paga).
export const HARDWARE_16: HardwareItem[] = [
  {
    concepto: 'Raspberry Pi 5',
    monto: 'Variable',
    nota: 'Nodo de cómputo edge para el kit de biométricos en obra.',
  },
  {
    concepto: 'Acelerador de IA',
    monto: 'Variable',
    nota: 'Inferencia local para reconocimiento facial y visión en sitio.',
  },
  {
    concepto: 'Biométricos ZKTeco',
    monto: 'Variable',
    nota: 'Control de acceso: entrada inequívoca en oficinas CR y primera obra.',
  },
];

export function fmtMXN(n: number): string {
  return '$' + n.toLocaleString('es-MX');
}

export type TagColor = 'orange' | 'gold' | 'muted' | 'green' | 'blue';

export interface CheckItem {
  text: string;
  dim?: boolean;
}

export interface ApprovalCriterion {
  text: string;
}

export interface PhaseData {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  period: string;
  tag: string;
  tagColor: TagColor;
  free?: boolean;
  flexible?: boolean;
  sessionsPerMonth: string;
  equipment?: string;
  equipmentOwner?: 'CR' | 'Ethos' | 'TBD';
  costNote?: string;
  honorariosRange?: string;
  items: CheckItem[];
  crRequirements: string[];
  gates: ApprovalCriterion[];
}

export interface CostMonth {
  mes: string;
  honorarios: number;
  gastos: number;
}

export interface PhaseCostSummary {
  phase: string;
  period: string;
  honorariosRange: string;
  gastosNote: string;
  status: 'free' | 'detailed' | 'estimate' | 'tbd';
}

export interface Benefit {
  num: string;
  title: string;
  body: string;
}

export interface NextStep {
  n: number;
  title: string;
  body: string;
}

export type Payer = 'CR' | 'Ethos';

export interface CostLineItem {
  concepto: string;
  monto: string;
  pagador: Payer;
  tipo: 'hardware' | 'honorarios' | 'gastos';
  nota?: string;
}

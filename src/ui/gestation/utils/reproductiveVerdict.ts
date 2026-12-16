import type { DeclarableReason, DiagnosisFemale, FemaleReproductiveVerdict, NotDiagnosedReason } from '@/features/gestation/hooks/useServiceOrders';

export type ChipColor = 'success' | 'error' | 'default' | 'warning' | 'info';

export const STAGE_LABELS: Record<'head' | 'body' | 'tail', string> = {
  head: 'Cabeza',
  body: 'Cuerpo',
  tail: 'Cola',
};

export const NOT_DIAGNOSED_REASON_LABELS: Record<NotDiagnosedReason, string> = {
  NOT_GATHERED: 'No bajó a manga',
  NOT_FOUND: 'No se encontró',
  OTHER: 'Otro motivo',
  CHECKED_IN_OTHER_ORDER: 'Se tactó en otra orden',
  PREGNANT_BEFORE_SERVICE: 'Ya estaba preñada al empezar',
};

export const DECLARABLE_REASONS: DeclarableReason[] = ['NOT_GATHERED', 'NOT_FOUND', 'OTHER'];

/** Stage label, or null when the producer did not declare it ("Preñada" alone is valid). */
export function stageLabel(stage?: string | null): string | null {
  return stage && stage in STAGE_LABELS ? STAGE_LABELS[stage as keyof typeof STAGE_LABELS] : null;
}

/** Stage implied by the months of a scan (same thresholds as the backend). */
export function stageFromMonths(months: number): 'head' | 'body' | 'tail' {
  if (months <= 1) return 'tail';
  if (months <= 2) return 'body';
  return 'head';
}

interface VerdictInput {
  reproductive_status: FemaleReproductiveVerdict;
  gestation_stage?: string | null;
  not_diagnosed_reason?: NotDiagnosedReason | null;
  is_provisional_empty?: boolean;
  is_empty_to_confirm?: boolean;
  empty_confirm_from?: string | null;
  other_order?: DiagnosisFemale['other_order'];
}

/**
 * Label and color of the current verdict of a female. Pregnant without stage reads "Preñada";
 * an empty scanned while still with the bulls is provisional.
 */
export function verdictChip(female: VerdictInput): { label: string; color: ChipColor } {
  switch (female.reproductive_status) {
    case 'PREGNANT': {
      const stage = stageLabel(female.gestation_stage);
      return { label: stage ? `Preñada (${stage})` : 'Preñada', color: 'success' };
    }
    case 'EMPTY':
      if (female.is_provisional_empty) return { label: 'Vacía provisoria · sigue con toros', color: 'warning' };
      if (female.is_empty_to_confirm) {
        // Scanned before an early pregnancy is detectable: re-check her from that day.
        const from = female.empty_confirm_from ?? '';
        return from <= todayIso()
          ? { label: 'Vacía a confirmar · re-tactar', color: 'warning' }
          : { label: `Vacía a confirmar · desde ${formatDay(from)}`, color: 'warning' };
      }
      return { label: 'Vacía', color: 'error' };
    case 'NOT_DIAGNOSED':
      if (female.other_order?.kind === 'CHECKED_THERE') return { label: `Se tactó en ${female.other_order.code}`, color: 'default' };
      if (female.other_order?.kind === 'PREGNANT_BEFORE') return { label: `Ya estaba preñada al empezar · ${female.other_order.code}`, color: 'default' };
      return {
        label: female.not_diagnosed_reason
          ? `Sin diagnóstico · ${NOT_DIAGNOSED_REASON_LABELS[female.not_diagnosed_reason]}`
          : 'Sin diagnóstico',
        color: 'default',
      };
    case 'EXITED':
      return { label: 'Salió (muerte / venta)', color: 'default' };
    default:
      if (female.other_order?.kind === 'LOAD_THERE') return { label: `Su tacto va en ${female.other_order.code}`, color: 'warning' };
      return { label: 'Pendiente de tacto', color: 'info' };
  }
}

export const VERDICT_SHORT_LABELS: Record<FemaleReproductiveVerdict, string> = {
  UNCHECKED: 'Sin tactar',
  PREGNANT: 'Preñada',
  EMPTY: 'Vacía',
  NOT_DIAGNOSED: 'Sin diagnóstico',
  EXITED: 'Salió',
};

/** dd/mm/yyyy for a Y-m-d date. */
export function formatDay(date?: string | null): string {
  if (!date) return '—';
  const [y, m, d] = date.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

export function todayIso(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

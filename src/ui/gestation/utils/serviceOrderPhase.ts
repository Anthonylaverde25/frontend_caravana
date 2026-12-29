import { differenceInCalendarDays, format } from 'date-fns';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import type { StatusTone } from '@/configs/theme/statusTones';
import { formatDay } from './reproductiveVerdict';
import { hasServiceEnded } from './serviceOrderStatus';

/**
 * What the user sees as the state of an order. The stored status follows the bulls (in the batch,
 * withdrawn, closed); the diagnosis runs alongside from the first day of service. The phase joins
 * both: it is derived, never stored, so it cannot drift when a female joins or a provisional
 * empty goes back to pending.
 */
export type ServiceOrderPhase =
  | 'PLANNED'
  | 'DRAFT'
  | 'IN_SERVICE'
  | 'INSEMINATING'
  | 'BULLS_WITHDRAWN'
  | 'DIAGNOSING'
  | 'READY_TO_CLOSE'
  | 'DIAGNOSED'
  | 'REJECTED'
  | 'CANCELLED';

export interface ServiceOrderPhaseInfo {
  phase: ServiceOrderPhase;
  label: string;
  tone: StatusTone;
  /** Where the bulls are and how far the diagnosis went; null when there is nothing to add. */
  detail: string | null;
  isOpen: boolean;
}

export const PHASE_LABELS: Record<ServiceOrderPhase, string> = {
  PLANNED: 'Planificada',
  DRAFT: 'Borrador',
  IN_SERVICE: 'En servicio',
  INSEMINATING: 'Inseminando',
  BULLS_WITHDRAWN: 'Tacto pendiente',
  DIAGNOSING: 'Tacto en curso',
  READY_TO_CLOSE: 'Lista para cerrar',
  DIAGNOSED: 'Diagnosticada',
  REJECTED: 'Rechazada',
  CANCELLED: 'Cancelada',
};

/** What each phase means; the colours of a tone live in the theme. */
export const PHASE_TONES: Record<ServiceOrderPhase, StatusTone> = {
  PLANNED: 'neutral',
  DRAFT: 'neutral',
  IN_SERVICE: 'progress',
  INSEMINATING: 'progress',
  BULLS_WITHDRAWN: 'attention',
  DIAGNOSING: 'progress',
  READY_TO_CLOSE: 'done',
  DIAGNOSED: 'done',
  REJECTED: 'danger',
  CANCELLED: 'neutral',
};

const CLOSED_PHASES: Record<string, ServiceOrderPhase> = {
  DRAFT: 'DRAFT',
  SUCCESS: 'DIAGNOSED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED',
};

function info(phase: ServiceOrderPhase, detail: string | null, isOpen: boolean): ServiceOrderPhaseInfo {
  return { phase, label: PHASE_LABELS[phase], tone: PHASE_TONES[phase], detail, isOpen };
}

function formatRate(rate: number | null | undefined, kind: 'parcial' | 'final'): string {
  return rate !== null && rate !== undefined ? ` · preñez ${kind} ${rate.toFixed(1)}%` : '';
}

/** A planned order says how far its day is: reaching it does not start the order. */
function plannedDetail(day: string): string {
  const today = format(new Date(), 'yyyy-MM-dd');
  if (day === today) return 'Para hoy';
  if (day > today) return `Inicio ${formatDay(day)}`;
  const late = differenceInCalendarDays(new Date(`${today}T12:00:00`), new Date(`${day}T12:00:00`));
  return `Atrasada ${late} ${late === 1 ? 'día' : 'días'}`;
}

export function getServiceOrderPhase(order: ServiceOrder): ServiceOrderPhaseInfo {
  const phase = phaseOf(order);
  // Its phase stays (the bulls can still be withdrawn or taken), but it is no longer «en servicio».
  return order.bulls_left_alone && phase.phase === 'IN_SERVICE' ? { ...phase, label: 'Servicio terminado', tone: 'attention' } : phase;
}

/** Its bulls all left and it stays open: known only when the order brings its bulls. */
function waitsForBulls(order: ServiceOrder): boolean {
  const bulls = order.male_details ?? [];
  return bulls.length > 0 && !bulls.some((bull) => bull.status === 'ACTIVE');
}

function phaseOf(order: ServiceOrder): ServiceOrderPhaseInfo {
  const status = order.status.toUpperCase();

  if (status === 'PLANNED') return info('PLANNED', plannedDetail(order.planned_start_date), false);

  if (status === 'SUCCESS') {
    const rate = formatRate(order.final_pregnancy_rate, 'final').replace(/^ · /, '');
    return info('DIAGNOSED', rate || null, false);
  }
  if (status in CLOSED_PHASES) return info(CLOSED_PHASES[status], null, false);
  if (status !== 'APPROVED' && !hasServiceEnded(status)) {
    return { phase: 'DRAFT', label: order.status, tone: 'neutral', detail: null, isOpen: false };
  }

  const bullsWithdrawn = hasServiceEnded(status);
  const ai = order.service_method === 'AI' ? order.insemination_summary : null;
  // The females left and the bulls stayed: the service ended, the bulls are not serving anybody.
  const bulls = ai
    ? inseminationDetail(ai, bullsWithdrawn)
    : bullsWithdrawn
      ? 'Toros retirados'
      : order.bulls_left_alone
        ? 'Toros solos'
        : waitsForBulls(order)
          ? 'Sin toros, espera el reemplazo'
          : 'Toros en servicio';
  const summary = order.diagnosis_summary;
  const baseline: ServiceOrderPhase = bullsWithdrawn ? 'BULLS_WITHDRAWN' : ai ? 'INSEMINATING' : 'IN_SERVICE';

  // A provisional empty was scanned: the tacto happened, even though her verdict is not final yet.
  const provisional = summary?.provisional_empty ?? 0;
  const scanned = (summary?.evaluated ?? 0) + provisional;

  if (!summary || summary.total === 0 || scanned === 0) {
    const suggested = bullsWithdrawn && order.suggested_diagnosis_date ? ` · tactar desde ${formatDay(order.suggested_diagnosis_date)}` : ' · sin tactar';
    return info(baseline, `${bulls}${suggested}`, true);
  }

  // Closing today ends the exposure: empties scanned today become final, so the order can close.
  const pendingToClose = order.pending_if_closed_today ?? summary.pending;
  const toConfirm = summary.empty_to_confirm ?? 0;
  const provisionalNote =
    (provisional > 0 ? ` · ${provisional} vacía(s) provisoria(s)` : '') + (toConfirm > 0 ? ` · ${toConfirm} vacía(s) a confirmar` : '');
  const progress = `${scanned}/${summary.total}${formatRate(summary.partial_rate, 'parcial')}${provisionalNote}`;
  const phase: ServiceOrderPhase = pendingToClose === 0 ? 'READY_TO_CLOSE' : 'DIAGNOSING';
  return info(phase, `${bulls} · tacto ${progress}`, true);
}

/** AI (semen S-B): how far the inseminations went and whether repaso bulls are in the batch. */
function inseminationDetail(ai: NonNullable<ServiceOrder['insemination_summary']>, ended: boolean): string {
  const progress = `${ai.inseminated}/${ai.females} inseminadas`;
  if (ended) return `Servicio terminado · ${progress}`;
  return ai.repaso_bulls_active > 0 ? `${progress} · toros de repaso en lote` : progress;
}

/** One line under the batch name: what serves the females (bulls, or AI with its repaso bulls). */
export function orderHeadline(order: ServiceOrder): string {
  const females = `${order.female_caravan_ids.length} vientres`;
  if (order.service_method !== 'AI') return `${order.male_caravan_ids.length} toros · ${females}`;
  const repaso = order.insemination_summary?.repaso_bulls_active ?? 0;
  return `IA · ${females}${repaso > 0 ? ` · ${repaso} toro(s) de repaso` : ''}`;
}

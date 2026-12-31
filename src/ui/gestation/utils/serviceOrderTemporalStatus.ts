import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns';
import { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { formatDay } from './reproductiveVerdict';
import { PHASE_LABELS } from './serviceOrderPhase';
import { hasServiceEnded } from './serviceOrderStatus';

/** The canonical service length: the withdrawal is asked for by then, whatever was planned. */
const STANDARD_WINDOW_DAYS = 90;

export type TemporalStatusKind = 'ON_TRACK' | 'CLOSING_SOON' | 'OVERDUE' | 'BULLS_WITHDRAWN' | 'COMPLETED' | 'CANCELLED';

export interface ServiceOrderTemporalStatus {
  daysInService: number | null;
  daysRemaining: number | null;
  /** Days from the start of the service to its planned end. */
  windowDays: number | null;
  statusKind: TemporalStatusKind;
  label: string;
  shortLabel: string;
  chipColor: 'success' | 'warning' | 'error' | 'primary' | 'default';
  isClosingSoon: boolean;
  isOverdue: boolean;
  isCompleted: boolean;
  /** Bulls withdrawn: the service ended, the order stays open until its diagnosis is complete. */
  isBullsWithdrawn: boolean;
  effectiveEndDate: string | null;
  effectivePlannedEndDate: string | null;
}

/** A stored date as the local day it names: read as UTC, it falls on the day before. */
const localDay = (value: string): Date => parseISO(value.slice(0, 10));

/**
 * Computes temporal service window metrics according to the canonical 90-day Carrillo standard.
 * Handles dual directionality: pro-active countdown alerts & recorded completions.
 */
export function computeServiceOrderTemporalStatus(
  order: ServiceOrder | null | undefined,
  batchPlannedStartDate?: string | null,
  batchPlannedEndDate?: string | null
): ServiceOrderTemporalStatus {
  if (!order) {
    return {
      daysInService: null,
      daysRemaining: null,
      windowDays: null,
      statusKind: 'ON_TRACK',
      label: 'Sin datos',
      shortLabel: '—',
      chipColor: 'default',
      isClosingSoon: false,
      isOverdue: false,
      isCompleted: false,
      isBullsWithdrawn: false,
      effectiveEndDate: null,
      effectivePlannedEndDate: null,
    };
  }

  // It is not running: no day of service to count, nor a window to warn about.
  if (order.status === 'CANCELLED' || order.status === 'REJECTED') {
    const label = PHASE_LABELS[order.status];
    return {
      daysInService: null,
      daysRemaining: null,
      windowDays: null,
      statusKind: 'CANCELLED',
      label,
      shortLabel: label,
      chipColor: 'default',
      isClosingSoon: false,
      isOverdue: false,
      isCompleted: false,
      isBullsWithdrawn: false,
      effectiveEndDate: order.actual_end_date || null,
      effectivePlannedEndDate: order.planned_end_date || batchPlannedEndDate || null,
    };
  }

  // Closed only by its diagnosis: withdrawing the bulls ends the service, not the order.
  const isCompleted = order.status === 'SUCCESS';
  // The service ended: the torada left, or an AI service was ended (semen S-B).
  const isBullsWithdrawn = hasServiceEnded(order.status);
  const endedWord = order.service_method === 'AI' ? 'Servicio terminado' : 'Toros retirados';

  // 1. Resolve start date
  const startStr = order.actual_start_date || order.planned_start_date || batchPlannedStartDate;
  const startDate = startStr ? localDay(startStr) : null;

  // 2. Resolve actual end date if finished
  const endStr = order.actual_end_date || null;
  const endDate = endStr ? localDay(endStr) : null;

  // 3. Resolve planned end date (fallback to startDate + 90 days if missing)
  let plannedEndStr = order.planned_end_date || batchPlannedEndDate || null;
  if (!plannedEndStr && startDate) {
    plannedEndStr = format(addDays(startDate, STANDARD_WINDOW_DAYS), 'yyyy-MM-dd');
  }
  const plannedEndDate = plannedEndStr ? localDay(plannedEndStr) : null;
  const windowDays = startDate && plannedEndDate ? differenceInCalendarDays(plannedEndDate, startDate) : null;

  // 4. Calculate days in service
  let daysInService: number | null = null;
  if (startDate) {
    daysInService = Math.max(0, differenceInCalendarDays(endDate || new Date(), startDate));
  }

  // 5. Closed by its diagnosis
  if (isCompleted) {
    const rate = order.final_pregnancy_rate;
    return {
      daysInService,
      daysRemaining: null,
      windowDays,
      statusKind: 'COMPLETED',
      label: rate !== null && rate !== undefined ? `Diagnosticada · preñez ${rate.toFixed(1)}%` : 'Diagnosticada',
      shortLabel: 'Diagnosticada',
      chipColor: 'success',
      isClosingSoon: false,
      isOverdue: false,
      isCompleted: true,
      isBullsWithdrawn: false,
      effectiveEndDate: endStr,
      effectivePlannedEndDate: plannedEndStr,
    };
  }

  // 5b. Bulls withdrawn, the order still open (diagnosis suggested from withdrawal + 45 days)
  if (isBullsWithdrawn) {
    const suggested = order.suggested_diagnosis_date ?? null;
    const overdue = suggested !== null && suggested < format(new Date(), 'yyyy-MM-dd');
    return {
      daysInService,
      daysRemaining: null,
      windowDays,
      statusKind: 'BULLS_WITHDRAWN',
      label: suggested ? `${endedWord} · tactar desde ${formatDay(suggested)}` : endedWord,
      shortLabel: order.service_method === 'AI' ? 'Servicio terminado' : 'Torada retirada',
      chipColor: overdue ? 'warning' : 'primary',
      isClosingSoon: false,
      isOverdue: false,
      isCompleted: false,
      isBullsWithdrawn: true,
      effectiveEndDate: endStr,
      effectivePlannedEndDate: plannedEndStr,
    };
  }

  // 5c. AI without a planned end (semen S-B, E10): no 90-day window, no withdrawal alerts.
  if (order.service_method === 'AI' && !order.planned_end_date) {
    return {
      daysInService,
      daysRemaining: null,
      windowDays: null,
      statusKind: 'ON_TRACK',
      label: daysInService !== null ? `Inseminación · día ${daysInService}` : 'Inseminación',
      shortLabel: daysInService !== null ? `Día ${daysInService}` : 'En servicio',
      chipColor: 'primary',
      isClosingSoon: false,
      isOverdue: false,
      isCompleted: false,
      isBullsWithdrawn: false,
      effectiveEndDate: endStr,
      effectivePlannedEndDate: null,
    };
  }

  // 6. Calculate days remaining against planned end date
  const daysRemaining = plannedEndDate ? differenceInCalendarDays(plannedEndDate, new Date()) : null;

  // 7. Determine status kind
  const isOverdue =
    (daysRemaining !== null && daysRemaining <= 0) ||
    (daysInService !== null && daysInService >= STANDARD_WINDOW_DAYS);

  const isClosingSoon = !isOverdue && daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0;

  let statusKind: TemporalStatusKind = 'ON_TRACK';
  let label = 'En servicio';
  let shortLabel = 'En servicio';
  let chipColor: 'success' | 'warning' | 'error' | 'primary' | 'default' = 'primary';

  if (isOverdue) {
    statusKind = 'OVERDUE';
    chipColor = 'error';
    if (daysRemaining !== null && daysRemaining < 0) {
      const overDays = Math.abs(daysRemaining);
      label = `Ventana cumplida (+${overDays}d): Retiro obligatorio`;
      shortLabel = `Vencido (+${overDays}d)`;
    } else {
      label = `Ventana de ${daysRemaining === 0 ? (windowDays ?? STANDARD_WINDOW_DAYS) : STANDARD_WINDOW_DAYS}d cumplida: Retiro de toros requerido`;
      shortLabel = 'Retiro requerido';
    }
  } else if (isClosingSoon) {
    statusKind = 'CLOSING_SOON';
    chipColor = 'warning';
    label = `Próximo al cierre: Faltan ${daysRemaining} día${daysRemaining === 1 ? '' : 's'}`;
    shortLabel = `Faltan ${daysRemaining}d`;
  } else {
    statusKind = 'ON_TRACK';
    chipColor = 'primary';
    if (daysRemaining !== null && daysInService !== null) {
      label = `Día ${daysInService} de ${windowDays} (Faltan ${daysRemaining}d)`;
      shortLabel = `${daysInService}d / ${windowDays}d`;
    } else if (daysInService !== null) {
      label = `${daysInService} días transcurridos`;
      shortLabel = `${daysInService} días`;
    }
  }

  return {
    daysInService,
    daysRemaining,
    windowDays,
    statusKind,
    label,
    shortLabel,
    chipColor,
    isClosingSoon,
    isOverdue,
    isCompleted: false,
    isBullsWithdrawn: false,
    effectiveEndDate: endStr,
    effectivePlannedEndDate: plannedEndStr,
  };
}

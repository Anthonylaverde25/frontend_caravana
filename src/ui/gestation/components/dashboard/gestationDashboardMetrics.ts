import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { getDaysLeft } from '../list/gestationListUtils';

const PROJECTED_MONTHS = 5;
const UPCOMING_BIRTH_DAYS = 30;
const TRANSFER_DAYS = 15;

export interface GestationStats {
  headCount: number;
  bodyCount: number;
  tailCount: number;
  headRate: string;
  upcomingBirths30d: number;
  /** Head-stage females due soon: to be moved to the maternity paddock. */
  upcomingTransferCount: number;
  pregnantHeifersCount: number;
}

export interface CalvingMonth {
  year: number;
  month: number;
  label: string;
}

export interface CalvingCalendarData {
  headData: number[];
  bodyData: number[];
  tailData: number[];
}

/** Without a declared due date she is never "due soon". */
function isDueWithin(caravan: Caravan, days: number): boolean {
  const daysLeft = getDaysLeft(caravan.active_gestation?.estimated_due_date);

  return daysLeft !== null && daysLeft <= days;
}

const countStage = (gestating: Caravan[], stage: string): number =>
  gestating.filter((c) => c.active_gestation?.gestation_stage === stage).length;

export function computeGestationStats(gestating: Caravan[]): GestationStats {
  const headCount = countStage(gestating, 'head');

  return {
    headCount,
    bodyCount: countStage(gestating, 'body'),
    tailCount: countStage(gestating, 'tail'),
    headRate: gestating.length > 0 ? `${((headCount / gestating.length) * 100).toFixed(1)}%` : '0.0%',
    upcomingBirths30d: gestating.filter((c) => isDueWithin(c, UPCOMING_BIRTH_DAYS)).length,
    upcomingTransferCount: gestating.filter(
      (c) => c.active_gestation?.gestation_stage === 'head' && isDueWithin(c, TRANSFER_DAYS)
    ).length,
    pregnantHeifersCount: gestating.filter((c) => (c.category || '').toLowerCase().includes('vaquillona')).length
  };
}

/** The current month and the ones that follow it. */
export function nextCalvingMonths(): CalvingMonth[] {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('es-ES', { month: 'long' });

  return Array.from({ length: PROJECTED_MONTHS }, (_, i) => {
    const day = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const label = formatter.format(day);

    return { year: day.getFullYear(), month: day.getMonth(), label: label.charAt(0).toUpperCase() + label.slice(1) };
  });
}

/** Expected calvings per month and stage. */
export function computeCalvingCalendar(gestating: Caravan[], months: CalvingMonth[]): CalvingCalendarData {
  const headData = months.map(() => 0);
  const bodyData = months.map(() => 0);
  const tailData = months.map(() => 0);
  const byStage: Record<string, number[]> = { head: headData, body: bodyData, tail: tailData };

  gestating.forEach((c) => {
    if (!c.active_gestation?.estimated_due_date) return;

    const dueDate = new Date(c.active_gestation.estimated_due_date);
    const index = months.findIndex((m) => m.year === dueDate.getFullYear() && m.month === dueDate.getMonth());
    const series = byStage[c.active_gestation.gestation_stage ?? ''];

    if (index !== -1 && series) series[index]++;
  });

  return { headData, bodyData, tailData };
}

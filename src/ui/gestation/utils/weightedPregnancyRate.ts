import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { ratedEmpty, ratedPregnant } from './unplannedExposure';

export interface WeightedPregnancyRate {
  pregnant: number;
  empty: number;
  diagnosed: number;
  /** Percent; null while no closed order has a final verdict. */
  rate: number | null;
}

/**
 * Pregnancy rate of the closed orders, weighted over all of them: pregnant over pregnant + empty,
 * never an average of each order's rate nor a share of the whole herd.
 */
export function weightedPregnancyRate(orders: ServiceOrder[]): WeightedPregnancyRate {
  const closed = orders.filter((o) => o.status === 'SUCCESS');
  const pregnant = closed.reduce((sum, o) => sum + ratedPregnant(o.diagnosis_summary), 0);
  const empty = closed.reduce((sum, o) => sum + ratedEmpty(o.diagnosis_summary), 0);
  const diagnosed = pregnant + empty;

  return { pregnant, empty, diagnosed, rate: diagnosed > 0 ? (pregnant * 100) / diagnosed : null };
}

import type { PaddockOccupancy } from '../entities/PaddockOccupancy';
import { daysLabel } from './paddockRules';

/** One of the three steps of a map scale, from less to more. */
export type ScaleStep = 0 | 1 | 2;

/** Upper limit of the first two steps of the days occupied; the third has none. */
export const OCCUPIED_LIMITS = [10, 30] as const;

/** Upper limit of the first two steps of the load, in heads per hectare. */
export const LOAD_LIMITS = [0.5, 1] as const;

const stepOf = (value: number, [first, second]: readonly [number, number]): ScaleStep =>
	value <= first ? 0 : value <= second ? 1 : 2;

export const occupiedStep = (days: number): ScaleStep => stepOf(days, OCCUPIED_LIMITS);
export const loadStep = (headsPerHa: number): ScaleStep => stepOf(headsPerHa, LOAD_LIMITS);

/**
 * How far the rest is from the paddock's own target: up to half, past half, reached. It counts days
 * only: whether the grass is ready is the producer's call.
 */
export function restStep(days: number, targetDays: number): ScaleStep {
	if (days >= targetDays) return 2;

	return days <= targetDays / 2 ? 0 : 1;
}

type Resting = Pick<PaddockOccupancy, 'daysResting' | 'restTargetDays' | 'effectiveRestTargetDays'>;

/** "objetivo 30 días", "objetivo 60 días por defecto"; null in a pen, which has no rest target. */
export function restTargetLabel(paddock: Pick<Resting, 'restTargetDays' | 'effectiveRestTargetDays'>): string | null {
	if (paddock.effectiveRestTargetDays === null) return null;

	return `objetivo ${daysLabel(paddock.effectiveRestTargetDays)}${paddock.restTargetDays === null ? ' por defecto' : ''}`;
}

/** "Descansa 20 de 30 días", "Descanso cumplido · 34 días", "Sin uso registrado". */
export function restProgressLabel(paddock: Resting): string {
	const { daysResting: days, effectiveRestTargetDays: target } = paddock;

	if (days === null) return 'Sin uso registrado';

	if (target === null) return days === 0 ? 'Libre desde hoy' : `Libre hace ${daysLabel(days)}`;

	return days >= target ? `Descanso cumplido · ${daysLabel(days)}` : `Descansa ${days} de ${daysLabel(target)}`;
}

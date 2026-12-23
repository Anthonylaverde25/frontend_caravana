import type { PaddockCover } from '../entities/PaddockCover';
import type { PaddockOccupancy } from '../entities/PaddockOccupancy';
import { coverLabel, forageNames } from './paddockCoverRules';
import { daysLabel, daysSince } from './paddockRules';
import { waterNotice, waterOn } from './paddockWaterloggingRules';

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

/** How the rest of an empty paddock goes: just grazed, recovering, ready to receive, or past its moment. */
export type RestStage = 'NEW' | 'RECOVERING' | 'READY' | 'PAST';

/** Part of the target up to which it counts as just grazed, and from which it is past it. */
export const REST_NEW_UNTIL = 1 / 3;
export const REST_PAST_FROM = 1.5;

/**
 * How far the rest is from the paddock's own target. It counts days only: whether the grass is ready
 * is the producer's call.
 */
export function restStage(days: number, targetDays: number): RestStage {
	if (days >= targetDays * REST_PAST_FROM) return 'PAST';

	if (days >= targetDays) return 'READY';

	return days > targetDays * REST_NEW_UNTIL ? 'RECOVERING' : 'NEW';
}

/** A state kept in an old answer does not know the use of the paddock. */
type WithUse = Partial<Pick<PaddockOccupancy, 'currentCover'>>;

/**
 * The crop the paddock is growing to be harvested, or null. While it stands the paddock is taken, even
 * with nobody in: its days empty are not rest. `daysAgo` asks for a day in the past.
 */
export function standingCrop({ currentCover }: WithUse, daysAgo = 0): PaddockCover | null {
	if (currentCover?.landUse !== 'CROP') return null;

	return currentCover.startedOn !== null && daysSince(currentCover.startedOn) < daysAgo ? null : currentCover;
}

type Resting = Pick<PaddockOccupancy, 'daysResting' | 'restTargetDays' | 'effectiveRestTargetDays'> & WithUse;

/** "objetivo 30 días", "objetivo 60 días por defecto"; null in a pen, which has no rest target. */
export function restTargetLabel(paddock: Pick<Resting, 'restTargetDays' | 'effectiveRestTargetDays'>): string | null {
	if (paddock.effectiveRestTargetDays === null) return null;

	return `objetivo ${daysLabel(paddock.effectiveRestTargetDays)}${paddock.restTargetDays === null ? ' por defecto' : ''}`;
}

/** "Descansa 20 de 30 días", "Descanso cumplido · 34 días", "Cultivo para cosecha · Maíz", "Nunca tuvo lotes". */
export function restProgressLabel(paddock: Resting): string {
	const crop = standingCrop(paddock);

	if (crop) return coverLabel(crop);

	const { daysResting: days, effectiveRestTargetDays: target } = paddock;

	if (days === null) return 'Nunca tuvo lotes';

	if (target === null) return days === 0 ? 'Libre desde hoy' : `Libre hace ${daysLabel(days)}`;

	return days >= target ? `Descanso cumplido · ${daysLabel(days)}` : `Descansa ${days} de ${daysLabel(target)}`;
}

type RestState = Resting & Pick<PaddockOccupancy, 'isOccupied'> & Partial<Pick<PaddockOccupancy, 'waterlogging'>>;

/** The rest stage of an empty paddock; null when occupied, a pen, under a crop, or that never had a batch. */
export function restStageOf(paddock: RestState): RestStage | null {
	const { isOccupied, daysResting: days, effectiveRestTargetDays: target } = paddock;

	return isOccupied || standingCrop(paddock) || days === null || target === null ? null : restStage(days, target);
}

/** Empty, rested and with dry ground: it can receive a batch today. */
export function isReadyToGraze(paddock: RestState): boolean {
	const stage = restStageOf(paddock);

	return (stage === 'READY' || stage === 'PAST') && paddock.waterlogging?.extent !== 'TOTAL';
}

/** The rest told short, for a label on the map: "Listo · 64 d", "Pasado · 112 d", "Faltan 49 d", "Cultivo · Maíz". */
export function restShortLabel(paddock: Resting): string {
	const crop = standingCrop(paddock);

	if (crop) return coverLabel(crop, true);

	const { daysResting: days, effectiveRestTargetDays: target } = paddock;

	if (days === null) return 'Nunca tuvo lotes';

	if (target === null) return 'Vacío';

	const stage = restStage(days, target);

	if (stage === 'PAST') return `Pasado · ${days} d`;

	return stage === 'READY' ? `Listo · ${days} d` : `Faltan ${target - days} d`;
}

/** What the days suggest doing with the paddock, or null for nothing; the decision stays with the producer. */
export function nextActionLabel(paddock: PaddockOccupancy, firstReady: string | null): string | null {
	const { daysOccupied, daysResting, effectiveRestTargetDays: target } = paddock;

	if (paddock.kind === 'PEN') return null;

	if (standingCrop(paddock)) {
		return paddock.isOccupied
			? 'Revisar: hay animales en un cultivo para cosecha.'
			: 'Esperar la cosecha antes de meter un lote.';
	}

	if (paddock.waterlogging?.extent === 'TOTAL') {
		return paddock.isOccupied
			? 'Revisar: hay animales y no quedó ningún sector seco.'
			: 'Esperar a que se vaya el agua antes de meter un lote.';
	}

	if (paddock.isOccupied) {
		const days = daysOccupied ?? 0;

		if (occupiedStep(days) < 2) return null;

		return `Conviene rotarlo.${firstReady ? ` ${firstReady} está listo.` : ''}`;
	}

	if (daysResting === null || target === null) return 'Puede recibir un lote.';

	const stage = restStage(daysResting, target);

	if (stage === 'PAST') return `Usarlo primero: superó su descanso hace ${daysLabel(daysResting - target)}.`;

	return stage === 'READY'
		? 'Puede recibir un lote.'
		: `Esperar ${daysLabel(target - daysResting)} antes de meter un lote.`;
}

/** What to know about the destination before confirming; `alert` when it is not a rested, empty paddock. */
export function destinationNotice(paddock: PaddockOccupancy, daysAgo = 0): { alert: boolean; message: string } {
	const { name, effectiveRestTargetDays: target } = paddock;
	const crop = standingCrop(paddock, daysAgo);

	if (crop) {
		const plants = forageNames(crop);

		// The same words as the backend's warning, so the map does not tell it twice.
		return {
			alert: true,
			message: `${name} tiene un cultivo para cosecha${plants ? ` (${plants})` : ''}: los animales se lo van a comer.`
		};
	}

	if (paddock.isOccupied) {
		const heads = `${paddock.heads.toLocaleString('es-AR')} ${paddock.heads === 1 ? 'cabeza' : 'cabezas'}`;

		return {
			alert: true,
			message: `${name} ya tiene ${heads}: van a compartir el ${paddock.kind === 'PEN' ? 'corral' : 'potrero'}`
		};
	}

	const water = waterOn(paddock.waterlogging, daysAgo);

	if (water) return { alert: true, message: waterNotice(paddock, water) };

	if (paddock.kind === 'PEN') return { alert: false, message: 'Es un corral, no tiene descanso' };

	if (paddock.daysResting === null || target === null)
		return { alert: false, message: `${name} no tiene usos registrados` };

	// The rest it had on the day of the move, when it is registered later.
	const days = Math.max(0, paddock.daysResting - daysAgo);

	return days >= target
		? { alert: false, message: `${name} está listo: descansó ${daysLabel(days)}` }
		: { alert: true, message: `${name} todavía no está listo: faltan ${daysLabel(target - days)} de descanso` };
}

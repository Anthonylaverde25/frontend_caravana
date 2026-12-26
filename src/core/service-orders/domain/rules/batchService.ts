import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { isBreedingCandidate } from '@/core/caravans/domain/rules/isBreedingCandidate';
import type { ServiceType, StartBatchServicePayload } from '../entities/BatchService';
import { isFemale, isMale, registrableFemales } from './lotFemales';

/** The females of a batch: the empty ones of a breeding category are serviceable, the rest stay out. */
export function batchServiceFemales(caravans: Caravan[], batchId: number | undefined) {
	const females = batchId ? caravans.filter((c) => c.batch_id === batchId && isFemale(c)) : [];
	const serviceable = registrableFemales(females);

	return { serviceable, leftOut: females.length - serviceable.length };
}

/** Every serviceable female starts picked, but the excluded ones and those owing a tacto to another order. */
export const initiallyPicked = (serviceable: Caravan[], owingTacto: ReadonlyMap<number, unknown>): number[] =>
	serviceable.filter((c) => c.is_breeding_eligible && !owingTacto.has(c.id!)).map((c) => c.id!);

export const breedingMales = (caravans: Caravan[]): Caravan[] =>
	caravans.filter((c) => isMale(c) && isBreedingCandidate(c));

/** One bull serves alone; with several the user says how, and they start together. */
export const serviceTypeFor = (bulls: number, chosen: ServiceType): ServiceType => {
	if (bulls === 1) return 'single';

	return bulls > 1 && chosen === 'single' ? 'multi' : chosen;
};

/** Straws the order will expect per semen: one per picked female with that semen planned. */
export const plannedStrawsOf = (
	femaleIds: number[],
	plannedSemen: Record<number, number | null>
): Record<number, number> => {
	const straws: Record<number, number> = {};
	femaleIds.forEach((id) => {
		const itemId = plannedSemen[id];

		if (itemId) straws[itemId] = (straws[itemId] ?? 0) + 1;
	});

	return straws;
};

export const NO_FEMALES = 'No hay vientres vacíos para el servicio.';
export const NO_BULLS = 'Seleccioná al menos un toro.';
export const NO_START_DAY = 'Indicá la fecha de inicio del servicio.';

export interface NaturalService {
	bullIds: number[];
	/** The females picked one by one in a controlled service; null when every empty female is exposed. */
	pickedFemaleIds: number[] | null;
	startDate: string;
	endDate: string;
	serviceType: ServiceType;
	observations: string;
}

export const buildNaturalStart = (service: NaturalService): StartBatchServicePayload => ({
	male_caravan_ids: service.bullIds,
	is_controlled_service: service.pickedFemaleIds !== null,
	selected_female_caravan_ids: service.pickedFemaleIds ?? undefined,
	planned_start_date: service.startDate,
	planned_end_date: service.endDate,
	service_type: service.serviceType,
	observations: service.observations
});

export const buildAiStart = (service: {
	femaleIds: number[];
	plannedSemen: Record<number, number | null>;
	startDate: string;
	observations: string;
}): StartBatchServicePayload => ({
	service_method: 'AI',
	male_caravan_ids: [],
	selected_female_caravan_ids: service.femaleIds,
	planned_semen: service.femaleIds.flatMap((id) => {
		const itemId = service.plannedSemen[id] ?? null;

		return itemId === null ? [] : [{ female_caravan_id: id, item_id: itemId }];
	}),
	planned_start_date: service.startDate,
	observations: service.observations
});

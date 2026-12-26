import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { isBreedingCandidate } from '@/core/caravans/domain/rules/isBreedingCandidate';
import { outOfServiceReason, type OutOfServiceReason } from '@/core/caravans/domain/rules/outOfServiceReason';
import { NO_BULLS, NO_START_DAY } from './batchService';
import { isFemale } from './lotFemales';

/** A batch of the paddock with its females, and why it cannot enter the service, if it cannot. */
export interface PaddockServiceGroup {
	batchId: number;
	name: string;
	/** Empty females of a breeding category: the ones the bulls serve. */
	empty: Caravan[];
	/** Already pregnant: they share the paddock but stay out of the order. */
	pregnant: Caravan[];
	/** The rest of the batch (calves, males): they take no part in the service, each with why. */
	others: { animal: Caravan; reason: OutOfServiceReason }[];
	/** Fattening batch with empty heifers: they can pass to Recría from here, and then enter. */
	passable: Caravan[];
	/** Why the batch cannot be served (its activity, an order not closed yet); null when it can. */
	blockedBy: string | null;
}

/** Why a batch cannot enter a service, as the backend's ServiceStartPolicy says it. */
const blockedBy = (batch: Batch): string | null => {
	if (!batch.canEnterService()) {
		return `Es de ${batch.activity_name ?? 'otra actividad'}: sólo entran lotes de Cría o de Recría.`;
	}

	if (batch.hasUnclosedServiceOrder()) {
		const code = batch.unclosed_service_order?.code ?? batch.active_service_order?.code;

		return `Tiene la orden ${code ?? 'anterior'} sin cerrar.`;
	}

	return null;
};

const groupOf = (batch: Batch, animals: Caravan[]): PaddockServiceGroup => {
	const females = animals.filter((c) => isFemale(c) && isBreedingCandidate(c));
	const empty = females.filter((c) => !c.active_gestation);

	return {
		batchId: batch.id!,
		name: batch.name,
		empty,
		pregnant: females.filter((c) => !!c.active_gestation),
		others: animals
			.filter((c) => !females.includes(c))
			.flatMap((animal) => {
				const reason = outOfServiceReason(animal);

				return reason ? [{ animal, reason }] : [];
			}),
		passable:
			(batch.activity_code ?? '').toUpperCase() === 'INVERNADA'
				? empty.filter((c) => c.category_code === 'VAQUILLONA')
				: [],
		blockedBy: blockedBy(batch)
	};
};

/** The active batches standing in the paddock that have females. */
export const paddockServiceGroups = (paddockId: number, batches: Batch[], caravans: Caravan[]): PaddockServiceGroup[] =>
	batches
		.filter((batch) => batch.is_active && batch.current_paddock?.id === paddockId)
		.map((batch) => ({ batch, animals: caravans.filter((c) => c.batch_id === batch.id) }))
		.filter(({ animals }) => animals.some(isFemale))
		.map(({ batch, animals }) => groupOf(batch, animals));

const canBeServed = (group: PaddockServiceGroup): boolean => group.blockedBy === null && group.empty.length > 0;

/** The first thing still to load before the bulls go out; null when nothing is missing. */
export const releaseBullsProblem = (release: {
	groups: PaddockServiceGroup[];
	exposedCount: number;
	bullIds: number[];
	startDate: string;
}): string | null => {
	if (!release.groups.some(canBeServed)) return 'Ningún lote del potrero puede entrar a un servicio.';

	if (release.exposedCount === 0) return 'Marcá al menos un lote que entre al servicio.';

	if (release.bullIds.length === 0) return NO_BULLS;

	return release.startDate ? null : NO_START_DAY;
};

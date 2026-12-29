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
	/** Fattening batch with empty heifers: some of them can pass to Recría from here, and then enter. */
	passable: Caravan[];
	/** Fattening batch: it enters whole, and what it is for is asked. Never marked beforehand. */
	entersWhole: boolean;
	/** Why the batch cannot be served (its activity, an order not closed yet); null when it can. */
	blockedBy: string | null;
	/** Comes marked: a batch of Cría or of Reposición that can enter. The user takes off the ones that do not. */
	suggested: boolean;
}

/** A male or a heifer calf, but the calves at foot, which go with their mother. */
const staysInFattening = (animal: Caravan): boolean =>
	animal.lineage?.is_nursing !== true && (!isFemale(animal) || !isBreedingCandidate(animal));

/** Why a batch cannot enter a service, as the backend's ServiceStartPolicy and BreedingStepPolicy say it. */
const blockedBy = (batch: Batch, animals: Caravan[]): string | null => {
	if (!batch.canEnterService() && !batch.entersServiceAsWhole()) {
		return `Es de ${batch.activity_name ?? 'otra actividad'}: sólo entran lotes de Cría o de Recría.`;
	}

	if (batch.hasUnclosedServiceOrder()) {
		const code = batch.unclosed_service_order?.code ?? batch.active_service_order?.code;

		return `Tiene la orden ${code ?? 'anterior'} sin cerrar.`;
	}

	// It enters whole and stops being Invernada: males and heifer calves have no place in that.
	if (batch.entersServiceAsWhole() && animals.some(staysInFattening)) {
		return `Es de ${batch.activity_name ?? 'Invernada'} y entra entero: tiene machos o terneras. Pasá antes las vaquillonas a Recría.`;
	}

	return null;
};

const isReplacementHeifer = (animal: Caravan): boolean =>
	animal.category_code === 'VAQUILLONA' && animal.subcategory_code === 'REPOSICION';

/**
 * Batches kept to breed: the ones of Cría, and the replacement heifers, by the type of their batch or because all
 * its empty females are. Heifers for fattening or sale are left for the user: marking them asks their destination.
 */
const isForBreeding = (batch: Batch, empty: Caravan[]): boolean =>
	(batch.activity_code ?? '').toUpperCase() === 'CRIA' ||
	batch.batch_type_code === 'GROWING_REPLACEMENT_FEMALES' ||
	empty.every(isReplacementHeifer);

const canBeServed = (group: Pick<PaddockServiceGroup, 'blockedBy' | 'empty'>): boolean =>
	group.blockedBy === null && group.empty.length > 0;

const groupOf = (batch: Batch, animals: Caravan[]): PaddockServiceGroup => {
	const females = animals.filter((c) => isFemale(c) && isBreedingCandidate(c));
	const empty = females.filter((c) => !c.active_gestation);
	const blocked = blockedBy(batch, animals);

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
		entersWhole: batch.entersServiceAsWhole(),
		blockedBy: blocked,
		suggested:
			!batch.entersServiceAsWhole() && canBeServed({ blockedBy: blocked, empty }) && isForBreeding(batch, empty)
	};
};

/** The active batches standing in the paddock that have females. */
export const paddockServiceGroups = (paddockId: number, batches: Batch[], caravans: Caravan[]): PaddockServiceGroup[] =>
	batches
		.filter((batch) => batch.is_active && batch.current_paddock?.id === paddockId)
		.map((batch) => ({ batch, animals: caravans.filter((c) => c.batch_id === batch.id) }))
		.filter(({ animals }) => animals.some(isFemale))
		.map(({ batch, animals }) => groupOf(batch, animals));

/**
 * The batches that enter: the suggested ones, corrected by what the user marked or took off. Read from the groups
 * each time, so a batch that arrives late (still loading, or just created from here) is told the same way.
 */
export const markedBatchIds = (groups: PaddockServiceGroup[], byHand: Record<number, boolean>): number[] =>
	groups.filter((group) => byHand[group.batchId] ?? group.suggested).map((group) => group.batchId);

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

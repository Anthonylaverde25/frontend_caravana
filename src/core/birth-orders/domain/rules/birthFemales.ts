import type { Caravan, SireDTO } from '@/core/caravans/domain/entities/Caravan';
import type { BirthOrderAnimal } from '../entities/BirthOrder';
import type { BirthRollFemale } from '../entities/BirthRoll';
import type { ServiceHeldOrder, ServiceOrderHold } from '../entities/ServiceOrderHold';
import { isOpenBirthLine } from './birthLines';

/** The pregnant females of one batch: the ones an order may take, and the ones an open order holds. */
export interface FemaleBatchGroup {
	key: string;
	batchId: number | null;
	name: string;
	females: BirthRollFemale[];
	/** Females of this batch already held by an open birth order, by order code. */
	committed: { code: string; count: number }[];
	/** Females of this batch whose service order is not closed yet: their calving season has not started. */
	heldByService: ServiceHeldOrder[];
}

/** Without a due date, a female goes last. */
const byDueDate = (a: string | null, b: string | null): number => (a ?? '9999').localeCompare(b ?? '9999');

export const femaleFromCaravan = (caravan: Caravan): BirthRollFemale => ({
	caravanId: caravan.id,
	identification: caravan.identification,
	categoryLabel: caravan.category,
	batchName: caravan.batch_name,
	dueDate: caravan.active_gestation?.estimated_due_date ?? null,
	stage: caravan.active_gestation?.gestation_stage ?? null,
	sires: caravan.active_gestation?.sires ?? [],
	overdueReportedAt: caravan.active_gestation?.calving_overdue_reported_at ?? null
});

export const femaleFromOrderAnimal = (animal: BirthOrderAnimal): BirthRollFemale => ({
	caravanId: animal.caravan_id,
	identification: animal.identification ?? `#${animal.caravan_id}`,
	categoryLabel: animal.category_label,
	batchName: animal.current_batch_name ?? animal.source_batch_name,
	dueDate: animal.estimated_due_date,
	stage: animal.gestation_stage,
	sires: animal.sires,
	overdueReportedAt: animal.status === 'OVERDUE' ? animal.overdue_reported_at : null
});

/** The females a round still visits: overdue first, then soonest due. */
export const openFemalesOf = (animals: BirthOrderAnimal[]): BirthRollFemale[] =>
	animals
		.filter((a) => isOpenBirthLine(a.status))
		.sort(
			(a, b) =>
				Number(b.status === 'OVERDUE') - Number(a.status === 'OVERDUE') ||
				byDueDate(a.estimated_due_date, b.estimated_due_date)
		)
		.map(femaleFromOrderAnimal);

/** The females of an order, as the herd knows them today; one that left it, as her draft kept her. */
export const femalesOfOrder = (
	motherIds: number[],
	caravans: Caravan[],
	draftAnimals: BirthOrderAnimal[]
): BirthRollFemale[] => {
	const inHerd = new Map(caravans.map((c) => [c.id, c]));
	const inDraft = new Map(draftAnimals.map((a) => [a.caravan_id, a]));

	return motherIds.flatMap((id) => {
		const caravan = inHerd.get(id);
		const animal = inDraft.get(id);

		if (caravan) return [femaleFromCaravan(caravan)];

		return animal ? [femaleFromOrderAnimal(animal)] : [];
	});
};

export const pregnantFemalesOf = (caravans: Caravan[]): Caravan[] =>
	caravans.filter((c) => c.sex === 'H' && c.active_gestation != null);

/** The order of the sheet: by batch, and soonest due first in each one. */
export const byBatchThenDue = (a: BirthRollFemale, b: BirthRollFemale): number =>
	(a.batchName ?? '').localeCompare(b.batchName ?? '') ||
	byDueDate(a.dueDate, b.dueDate) ||
	a.identification.localeCompare(b.identification);

/** The sire the system uses when none is chosen: the confirmed one, never an unconfirmed candidate. */
export const suggestedSire = (sires: SireDTO[]): SireDTO | null => sires.find((s) => s.is_confirmed) ?? null;

/** Counts the given females by the service order that holds each one. */
export const countByServiceOrder = (femaleIds: number[], held: Map<number, ServiceOrderHold>): ServiceHeldOrder[] => {
	const orders = new Map<number, ServiceHeldOrder>();

	femaleIds.forEach((id) => {
		const hold = held.get(id);

		if (hold) orders.set(hold.orderId, { ...hold, count: (orders.get(hold.orderId)?.count ?? 0) + 1 });
	});

	return [...orders.values()];
};

/**
 * Pregnant females grouped by their current batch, soonest due first, so a whole batch — or the head
 * of the calving season — can be chosen at once. Females held by an open birth order are only
 * counted: a female cannot be in two. So are the ones whose service order is not closed yet. The
 * ones in `keep` are of the draft being edited: always offered.
 */
export const groupPregnantFemales = (
	caravans: Caravan[],
	committed: Map<number, string>,
	keep: number[],
	heldByService: Map<number, ServiceOrderHold>
): FemaleBatchGroup[] => {
	const kept = new Set(keep);
	const groups = new Map<string, FemaleBatchGroup>();
	const committedByGroup = new Map<string, Map<string, number>>();
	const heldByGroup = new Map<string, number[]>();

	pregnantFemalesOf(caravans).forEach((caravan) => {
		const key = caravan.batch_id != null ? `b${caravan.batch_id}` : 'none';

		if (!groups.has(key)) {
			groups.set(key, {
				key,
				batchId: caravan.batch_id,
				name: caravan.batch_name ?? 'Sin lote',
				females: [],
				committed: [],
				heldByService: []
			});
			committedByGroup.set(key, new Map());
			heldByGroup.set(key, []);
		}

		const code = committed.get(caravan.id);

		if (heldByService.has(caravan.id) && !kept.has(caravan.id)) {
			heldByGroup.get(key)!.push(caravan.id);
		} else if (code && !kept.has(caravan.id)) {
			const codes = committedByGroup.get(key)!;
			codes.set(code, (codes.get(code) ?? 0) + 1);
		} else {
			groups.get(key)!.females.push(femaleFromCaravan(caravan));
		}
	});

	return [...groups.values()]
		.map((group) => ({
			...group,
			females: [...group.females].sort(
				(a, b) => byDueDate(a.dueDate, b.dueDate) || a.identification.localeCompare(b.identification)
			),
			committed: [...committedByGroup.get(group.key)!.entries()].map(([code, count]) => ({ code, count })),
			heldByService: countByServiceOrder(heldByGroup.get(group.key)!, heldByService)
		}))
		.sort((a, b) => (a.batchId == null ? 1 : b.batchId == null ? -1 : a.name.localeCompare(b.name)));
};

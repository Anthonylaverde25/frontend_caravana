import type { CalfDraft, DestinationDraft, WeaningDeclaration } from '../entities/WeaningDeclaration';
import type { WeaningOrder } from '../entities/WeaningOrder';
import { destinationSignature, newDestination } from './destinations';
import { emptyCalf } from './weaningPayloads';

/** A batch created by an earlier execution is the batch it became. */
const draftOf = (d: WeaningOrder['destinations'][number]): DestinationDraft => {
	const batchId = d.resolved_batch_id ?? d.target_batch_id;

	return {
		...newDestination(),
		kind: d.stays_in_place ? 'stay' : batchId ? 'existing' : 'new',
		batchId,
		name: d.new_batch_name ?? d.label,
		isConfined: d.is_confined
	};
};

/** What an order declares, as the screens write it. */
export const declarationOfDraft = (order: WeaningOrder): WeaningDeclaration => {
	const destinations = order.destinations.map(draftOf);
	const keyOf = new Map(order.destinations.map((d, i) => [d.key, destinations[i].key]));
	const calfOf = (a: WeaningOrder['animals'][number]): CalfDraft => ({
		...emptyCalf(),
		destinationKey: a.destination_key ? (keyOf.get(a.destination_key) ?? null) : null,
		category: a.target_category_id
			? { categoryId: a.target_category_id, subcategoryId: a.target_subcategory_id }
			: null
	});

	return {
		calfIds: order.animals.map((a) => a.caravan_id),
		destinationMode: order.destination_mode,
		destinations,
		header: {
			weaningDate: order.weaning_date,
			weaningType: order.weaning_type ?? '',
			employeeId: order.assignee?.id ?? null,
			completedByEmployeeId: null,
			responsable: order.responsable ?? '',
			observations: order.observations ?? ''
		},
		categoryMode: order.category_mode,
		calves: Object.fromEntries(order.animals.map((a) => [a.caravan_id, calfOf(a)])),
		sourceOrder: null,
		weighingIncident: null
	};
};

/**
 * "Registrar destetadas": some pending calves of an open order were weaned. The registration starts
 * from what the order planned — where they go, how, their category — and may change it.
 */
export const declarationOfPending = (order: WeaningOrder, calfIds: number[], today: string): WeaningDeclaration => {
	const plan = declarationOfDraft(order);
	const chosen = new Set(calfIds);

	return {
		...plan,
		calfIds,
		header: { ...plan.header, weaningDate: today, observations: '' },
		calves: Object.fromEntries(Object.entries(plan.calves).filter(([id]) => chosen.has(Number(id)))),
		sourceOrder: {
			id: order.id,
			code: order.code,
			plannedDestinations: destinationSignature(order.destination_mode, plan.destinations),
			plannedType: order.weaning_type ?? '',
			assigneeId: order.assignee?.id ?? null
		}
	};
};

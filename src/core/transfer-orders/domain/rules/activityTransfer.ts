import type { CategoryPair } from '@/core/batch-types/domain/batchCategoryFit';
import type {
	EmitTransferOrderPayload,
	RegisterAnimalFields,
	RegisterTransferPayload
} from '../entities/TransferOrder';

export interface DestinationBatch {
	batchId: number;
	batchName: string;
}

/** One animal of the transfer and what was decided for it. */
export interface TransferredAnimal {
	caravanId: number;
	/** The category it has. */
	categoryId: number | null;
	subcategoryId: number | null;
	/** The category it takes; null when none was chosen. */
	target: Pick<CategoryPair, 'categoryId' | 'subcategoryId'> | null;
	/** The batch decides the activity. Null while it has none. */
	destination: { batchId: number; activityId: number } | null;
	/** What was measured at the chute. */
	chute?: RegisterAnimalFields;
}

/** Animals of one batch going to batches of one or several activities. */
export interface ActivityTransfer {
	sourceBatchId: number;
	activities: { activityId: number; batches: DestinationBatch[] }[];
	animals: TransferredAnimal[];
}

/** When it happened and who did it. The last two are only told when registering a past movement. */
export interface MovementFacts {
	movementDate: string;
	employeeId: number | null;
	/** Who did it, when it is not one of the employees. */
	responsable?: string;
	observations?: string;
}

/** The new category of an animal; null when it keeps the one it has. */
export function changedCategory({ categoryId, subcategoryId, target }: TransferredAnimal): TransferredAnimal['target'] {
	const same = target?.categoryId === categoryId && target?.subcategoryId === subcategoryId;

	return same ? null : target;
}

/** An order goes from one batch to one activity: the transfer becomes one movement per activity. */
export function movementsOf(transfer: ActivityTransfer, facts: MovementFacts): RegisterTransferPayload[] {
	const { employeeId, responsable, observations } = facts;

	return transfer.activities.map((activity) => ({
		...orderBase(transfer, activity, facts.movementDate),
		employee_id: employeeId,
		completed_by_employee_id: employeeId,
		...(responsable === undefined ? {} : { responsable: employeeId ? null : responsable.trim() || null }),
		...(observations === undefined ? {} : { observations: observations.trim() || null }),
		animals: animalsTo(transfer, activity.activityId).map((animal) => {
			const category = changedCategory(animal);

			return {
				...rollLine(animal),
				...animal.chute,
				...(category ? { category_id: category.categoryId, subcategory_id: category.subcategoryId } : {})
			};
		})
	}));
}

/** The orders to do later at the chute, one per activity, with the category said now or left for then. */
export function ordersToIssue(
	transfer: ActivityTransfer,
	{ movementDate, employeeId }: MovementFacts,
	categoryAtChute: boolean
): EmitTransferOrderPayload[] {
	return transfer.activities.map((activity) => {
		const animals = animalsTo(transfer, activity.activityId).map((animal) => {
			const category = categoryAtChute ? null : changedCategory(animal);

			return {
				...rollLine(animal),
				...(category
					? { target_category_id: category.categoryId, target_subcategory_id: category.subcategoryId }
					: {})
			};
		});
		const declared = animals.some((animal) => 'target_category_id' in animal);

		return {
			...orderBase(transfer, activity, movementDate),
			employee_id: employeeId,
			animals,
			// An order says the category changes only when somebody said so for some animal, or that it
			// is decided at the chute.
			...(categoryAtChute || declared
				? { category_mode: categoryAtChute ? ('AT_CHUTE' as const) : ('DECLARED' as const) }
				: {}),
			issue: true
		};
	});
}

const keyOf = (batchId: number) => `batch-${batchId}`;

const animalsTo = ({ animals }: ActivityTransfer, activityId: number) =>
	animals.filter(({ destination }) => destination?.activityId === activityId);

const rollLine = ({ caravanId, destination }: TransferredAnimal) => ({
	caravan_id: caravanId,
	destination_key: destination && keyOf(destination.batchId)
});

const orderBase = (
	{ sourceBatchId }: ActivityTransfer,
	{ activityId, batches }: ActivityTransfer['activities'][number],
	movementDate: string
) => ({
	source_batch_id: sourceBatchId,
	destination_activity_id: activityId,
	destination_mode: batches.length === 1 ? ('single' as const) : ('per_animal' as const),
	movement_date: movementDate,
	destinations: batches.map(({ batchId, batchName }) => ({
		key: keyOf(batchId),
		label: batchName,
		target_batch_id: batchId,
		new_batch_name: null,
		new_batch_type_id: null,
		is_confined: null
	}))
});

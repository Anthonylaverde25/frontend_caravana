import { useState } from 'react';
import {
	useCreateTransferOrders,
	useRegisterTransfer
} from '@/features/transfer-orders/hooks/useTransferOrderMutations';
import type {
	EmitTransferOrderPayload,
	RegisterAnimalFields,
	RegisterTransferPayload
} from '@/features/transfer-orders/types';
import { useSeparationWeaning } from '@/ui/weaning-orders/components/separation/useSeparationWeaning';
import { localToday } from '@/ui/exit-orders/components/exitOrderFormat';
import type { ActivityTotals, AssignedBatch, TransferAnimalRow } from './activityTransfer';
import type { TransferFacts } from './chute/ActivityTransferFactsCard';
import type { ChuteValidationBody } from './chute/useChuteFieldData';
import { currentKey } from './targetCategory';
import { targetPairOf } from './transferGroups';

interface Args {
	sourceBatchId: number;
	/** The ticked animals that move. */
	moving: TransferAnimalRow[];
	assignments: Record<number, AssignedBatch>;
	activities: ActivityTotals[];
	targets: Record<number, string>;
	/** The category is decided at the chute: the orders are issued without it. */
	atChute: boolean;
	/** Optional assigned employee when issuing or transferring immediately. */
	employeeId?: number | null;
	/** The registered orders, in turn; the issued ones are listed instead. */
	onDone: (orderIds: number[]) => void;
}

/** Registering a movement that already happened: its facts, the chute data and where a refusal goes. */
export interface RegisterExtras {
	facts: TransferFacts;
	fieldsOf: (caravanId: number) => RegisterAnimalFields;
	/** A 422 that names rows: spread over them. Answers how many rows it marked. */
	onRowErrors: (body: ChuteValidationBody | undefined, sentIds: number[]) => number;
}

const keyOf = (batchId: number) => `batch-${batchId}`;

/**
 * Turns the decided transfer into transfer orders, one per destination activity (an order goes from
 * one batch to one activity): registered (now, or on the day it happened with the chute data), or
 * issued to be done at the chute. The category travels only for the animals whose one changes.
 */
export function useActivityTransferSubmit({
	sourceBatchId,
	moving,
	assignments,
	activities,
	targets,
	atChute,
	employeeId = null,
	onDone
}: Args) {
	const register = useRegisterTransfer();
	const createMany = useCreateTransferOrders();
	const askWeaning = useSeparationWeaning();
	const [busy, setBusy] = useState(false);

	/** The new category of an animal, only when it differs from the one it has. */
	const changedPair = (row: TransferAnimalRow) => {
		const target = targets[row.id];

		return target && target !== currentKey(row) ? targetPairOf(row, targets) : null;
	};

	const baseOf = (activity: ActivityTotals, movementDate: string) => ({
		source_batch_id: sourceBatchId,
		destination_activity_id: activity.activityId,
		destination_mode: activity.batches.length === 1 ? ('single' as const) : ('per_animal' as const),
		movement_date: movementDate,
		destinations: activity.batches.map(({ ref }) => ({
			key: keyOf(ref.batchId),
			label: ref.batchName,
			target_batch_id: ref.batchId,
			new_batch_name: null,
			new_batch_type_id: null,
			is_confined: null
		}))
	});

	const rowsOf = (activity: ActivityTotals) =>
		moving.filter((row) => assignments[row.id]?.activityId === activity.activityId);

	/**
	 * Registers one order per activity, in turn; stops at the first one that fails (the ones before
	 * it stand, and their animals leave the grid). Without extras it is "Transferir": today, no data.
	 */
	const registerAll = async (extras?: RegisterExtras) => {
		setBusy(true);
		const orderIds: number[] = [];

		try {
			for (const activity of activities) {
				const payload: RegisterTransferPayload = {
					...baseOf(activity, extras?.facts.movementDate ?? localToday()),
					...(extras
						? {
								employee_id: extras.facts.employeeId,
								completed_by_employee_id: extras.facts.employeeId,
								responsable: extras.facts.employeeId ? null : extras.facts.responsable.trim() || null,
								observations: extras.facts.observations.trim() || null
							}
						: {
								employee_id: employeeId,
								completed_by_employee_id: employeeId
							}),
					animals: rowsOf(activity).map((row) => {
						const pair = changedPair(row);

						return {
							caravan_id: row.id,
							destination_key: keyOf(assignments[row.id].batchId),
							...(extras?.fieldsOf(row.id) ?? {}),
							...(pair ? { category_id: pair.categoryId, subcategory_id: pair.subcategoryId } : {})
						};
					})
				};

				const refused = (error: unknown) => {
					extras?.onRowErrors(
						(error as { response?: { data?: ChuteValidationBody } })?.response?.data,
						payload.animals.map((a) => a.caravan_id)
					);
					throw error;
				};

				try {
					orderIds.push((await register.mutateAsync(payload)).order.id);
				} catch (error) {
					// Parting mothers from their calves weans the calves: ask how, and register again.
					const weaningType = await askWeaning(error);

					if (!weaningType) refused(error);

					try {
						orderIds.push((await register.mutateAsync({ ...payload, weaning_type: weaningType })).order.id);
					} catch (retryError) {
						refused(retryError);
					}
				}
			}

			onDone(orderIds);
		} catch {
			// Each mutation already said what failed; the orders registered before it stand.
		} finally {
			setBusy(false);
		}
	};

	/** One order per destination activity, sent together: the backend creates all of them or none. */
	const issueOrders = async () => {
		const payloads: EmitTransferOrderPayload[] = activities.map((activity) => {
			const animals = rowsOf(activity).map((row) => {
				const pair = atChute ? null : changedPair(row);

				return {
					caravan_id: row.id,
					destination_key: keyOf(assignments[row.id].batchId),
					...(pair ? { target_category_id: pair.categoryId, target_subcategory_id: pair.subcategoryId } : {})
				};
			});

			return {
				...baseOf(activity, localToday()),
				employee_id: employeeId,
				animals,
				// An order says the category changes only when somebody said so for some animal, or
				// that it is decided at the chute.
				...(atChute
					? { category_mode: 'AT_CHUTE' as const }
					: animals.some((a) => 'target_category_id' in a)
						? { category_mode: 'DECLARED' as const }
						: {}),
				issue: true
			};
		});

		setBusy(true);

		try {
			await createMany.mutateAsync(payloads);
			onDone([]);
		} catch {
			// The mutation already said what failed; nothing was created.
		} finally {
			setBusy(false);
		}
	};

	/** How many ticked animals change category: the confirmation says it. */
	const categoryChanges = atChute ? 0 : moving.filter((row) => changedPair(row) !== null).length;

	return {
		transferNow: () => registerAll(),
		registerNow: (extras: RegisterExtras) => registerAll(extras),
		issueOrders,
		categoryChanges,
		busy
	};
}

import { useState } from 'react';
import {
	useCreateTransferOrders,
	useRegisterTransfer
} from '@/features/transfer-orders/hooks/useTransferOrderMutations';
import type { EmitTransferOrderPayload, RegisterTransferPayload } from '@/features/transfer-orders/types';
import { useSeparationWeaning } from '@/ui/weaning-orders/components/separation/useSeparationWeaning';
import { localToday } from '@/ui/exit-orders/components/exitOrderFormat';
import type { ActivityTotals, AssignedBatch, TransferAnimalRow } from './activityTransfer';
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
	onDone: () => void;
}

const keyOf = (batchId: number) => `batch-${batchId}`;

/**
 * Turns the decided transfer into transfer orders, one per destination activity (an order goes from
 * one batch to one activity): registered now, or issued to be done at the chute. The category
 * travels only for the animals whose one changes.
 */
export function useActivityTransferSubmit({
	sourceBatchId,
	moving,
	assignments,
	activities,
	targets,
	atChute,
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

	const baseOf = (activity: ActivityTotals) => ({
		source_batch_id: sourceBatchId,
		destination_activity_id: activity.activityId,
		destination_mode: activity.batches.length === 1 ? ('single' as const) : ('per_animal' as const),
		movement_date: localToday(),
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

	/** Runs one order per activity, in turn; stops at the first one that fails. */
	const runAll = async (send: (activity: ActivityTotals) => Promise<unknown>) => {
		setBusy(true);

		try {
			for (const activity of activities) await send(activity);

			onDone();
		} catch {
			// Each mutation already said what failed; the orders sent before it stand.
		} finally {
			setBusy(false);
		}
	};

	const transferNow = () =>
		runAll(async (activity) => {
			const payload: RegisterTransferPayload = {
				...baseOf(activity),
				animals: rowsOf(activity).map((row) => {
					const pair = changedPair(row);

					return {
						caravan_id: row.id,
						destination_key: keyOf(assignments[row.id].batchId),
						...(pair ? { category_id: pair.categoryId, subcategory_id: pair.subcategoryId } : {})
					};
				})
			};

			try {
				await register.mutateAsync(payload);
			} catch (error) {
				// Parting mothers from their calves weans the calves: ask how, and register again.
				const weaningType = await askWeaning(error);

				if (!weaningType) throw error;

				await register.mutateAsync({ ...payload, weaning_type: weaningType });
			}
		});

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
				...baseOf(activity),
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
			onDone();
		} catch {
			// The mutation already said what failed; nothing was created.
		} finally {
			setBusy(false);
		}
	};

	/** How many ticked animals change category: the confirmation says it. */
	const categoryChanges = atChute ? 0 : moving.filter((row) => changedPair(row) !== null).length;

	return { transferNow, issueOrders, categoryChanges, busy };
}

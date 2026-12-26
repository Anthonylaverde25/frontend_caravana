import type { RegisterAnimalFields } from '@/core/transfer-orders/domain/entities/TransferOrder';
import { TransferRejectedError } from '@/core/transfer-orders/domain/errors/TransferErrors';
import {
	type ActivityTransfer,
	type MovementFacts,
	changedCategory,
	ordersToIssue
} from '@/core/transfer-orders/domain/rules/activityTransfer';
import { useCreateTransferOrders, useRegisterTransfer } from '@/features/transfer-orders/hooks/useActivityTransfer';
import { localToday } from '@/ui/exit-orders/components/exitOrderFormat';
import { useSeparationWeaning } from '@/ui/weaning-orders/components/separation/useSeparationWeaning';
import type { ActivityTotals, AssignedBatch, TransferAnimalRow } from './activityTransfer';
import type { TransferFacts } from './chute/ActivityTransferFactsCard';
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
	/** The server refused the movement: what it said of each animal goes to its row. */
	onRejected: (rejection: TransferRejectedError) => void;
}

/** Sends the decided transfer: moved now, registered with its facts, or issued to do at the chute. */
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

	const transferWith = (fieldsOf?: RegisterExtras['fieldsOf']): ActivityTransfer => ({
		sourceBatchId,
		activities: activities.map(({ activityId, batches }) => ({
			activityId,
			batches: batches.map(({ ref }) => ref)
		})),
		animals: moving.map((row) => ({
			caravanId: row.id,
			categoryId: row.categoryId,
			subcategoryId: row.subcategoryId,
			target: targetPairOf(row, targets),
			destination: assignments[row.id] ?? null,
			chute: fieldsOf?.(row.id)
		}))
	});
	const today = (): MovementFacts => ({ movementDate: localToday(), employeeId });

	const registerAll = async (facts: MovementFacts, extras?: RegisterExtras) => {
		try {
			onDone(await register.mutateAsync({ transfer: transferWith(extras?.fieldsOf), facts, askWeaning }));
		} catch (error) {
			// The mutation already said what failed; the orders registered before it stand.
			if (error instanceof TransferRejectedError) extras?.onRejected(error);
		}
	};

	const issueOrders = async () => {
		try {
			await createMany.mutateAsync(ordersToIssue(transferWith(), today(), atChute));
			onDone([]);
		} catch {
			// The mutation already said what failed; nothing was created.
		}
	};

	return {
		/** "Transferir": today, without chute data. */
		transferNow: () => registerAll(today()),
		registerNow: (extras: RegisterExtras) => registerAll(extras.facts, extras),
		issueOrders,
		/** How many ticked animals change category: the confirmation says it. */
		categoryChanges: atChute
			? 0
			: transferWith().animals.filter((animal) => changedCategory(animal) !== null).length,
		busy: register.isPending || createMany.isPending
	};
}

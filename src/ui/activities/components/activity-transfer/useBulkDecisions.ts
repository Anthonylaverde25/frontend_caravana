import { useMemo } from 'react';
import type { CategoryOption } from '@/features/categories/categoryLabels';
import { withItsCalves, type AssignedBatch, type TransferAnimalRow } from './activityTransfer';
import { groupOfRow } from './transferGroups';
import type { DestinationOptions } from './useTransferAssignments';

interface Args {
	/** Every animal of the batch: a ticked mother brings her untagged calf, on screen or not. */
	rows: TransferAnimalRow[];
	/** The rows on screen, after the sex filter and the search. */
	visible: TransferAnimalRow[];
	chosen: Set<number>;
	targets: Record<number, string>;
	targetOptionsByRow: Map<number, CategoryOption[]>;
	setTarget: (caravanId: number, key: string) => void;
	optionsFor: (groups: ReturnType<typeof groupOfRow>[]) => DestinationOptions[];
	assign: (caravanIds: number[], batch: AssignedBatch | null) => void;
}

/**
 * The bulk decisions of the transfer: what applies to every ticked animal on screen. A category or a
 * batch is offered only when it fits all of them, so one choice never leaves a cell in a wrong state.
 */
export function useBulkDecisions({
	rows,
	visible,
	chosen,
	targets,
	targetOptionsByRow,
	setTarget,
	optionsFor,
	assign
}: Args) {
	const scope = useMemo(() => visible.filter((r) => r.tagged && chosen.has(r.id)), [visible, chosen]);
	const ids = useMemo(() => scope.map((r) => r.id), [scope]);
	const groups = useMemo(
		() => scope.flatMap((r) => withItsCalves(rows, r)).map((r) => groupOfRow(r, targets)),
		[rows, scope, targets]
	);

	// The target categories every animal in scope may take (by sex, castration and age).
	const categoryOptions = useMemo(() => {
		if (scope.length === 0) return [];

		const [first, ...rest] = scope.map((r) => targetOptionsByRow.get(r.id) ?? []);

		return first.filter((option) => rest.every((list) => list.some((o) => o.key === option.key)));
	}, [scope, targetOptionsByRow]);

	const batchOptions = useMemo(() => (scope.length === 0 ? [] : optionsFor(groups)), [scope, groups, optionsFor]);

	return {
		count: scope.length,
		ids,
		groups,
		categoryOptions,
		batchOptions,
		applyCategory: (key: string) => ids.forEach((id) => setTarget(id, key)),
		applyBatch: (batch: AssignedBatch) => assign(ids, batch)
	};
}

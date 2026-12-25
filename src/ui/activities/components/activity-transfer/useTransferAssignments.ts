import { useCallback, useEffect, useMemo, useState } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import type { Activity, ActivityBatch } from '@/core/activities/domain/entities/Activity';
import { useActivities } from '@/features/activities/hooks/useActivities';
import { useBatchTypes } from '@/features/batch-types/hooks/useBatchTypes';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';
import { stageUi } from '../production-sheet/stageUi';
import { withItsCalves, type ActivityTotals, type AssignedBatch, type TransferAnimalRow } from './activityTransfer';
import { batchAccepts, buildGroups, groupOfRow, isTypedFor, type TransferGroup } from './transferGroups';

/** The batches one animal may go to, by destination activity. */
export interface DestinationOptions {
	/** `isSource`: the source batch's own activity, offered first (another batch of the same activity). */
	activity: { id: number; name: string; color: string; isSource?: boolean };
	batches: ActivityBatch[];
}

/** How a group of the batch menus is titled: the activity, and whether it is the source's own. */
export const destinationGroupLabel = (activity: DestinationOptions['activity']): string =>
	activity.isSource ? `${activity.name.toUpperCase()} · MISMA ACTIVIDAD` : activity.name.toUpperCase();

interface Args {
	rows: TransferAnimalRow[];
	chosen: Set<number>;
	targets: Record<number, string>;
	open: boolean;
	sourceBatchId: number | undefined;
	sourceActivityId: number | undefined;
	/** The category is decided at the chute: it is not known yet, so it does not filter the batches. */
	atChute: boolean;
}

/**
 * The destination batch of each ticked animal. Its cell offers the batches its target category may
 * go to: first the other batches of the source's own activity, then every other activity. The batch
 * decides the activity, and one order is made per activity.
 * With the category left for the chute every batch of the activity is offered: the API checks the
 * category against the batch when the order is executed.
 */
export function useTransferAssignments({
	rows,
	chosen,
	targets,
	open,
	sourceBatchId,
	sourceActivityId,
	atChute
}: Args) {
	const { activeCompanyId } = useCompany();
	const { data: activities = [] } = useActivities(activeCompanyId);
	const { data: batchTypes = [] } = useBatchTypes();
	const { categories } = useAnimalCategories();
	const [assigned, setAssignments] = useState<Record<number, AssignedBatch>>({});

	useEffect(() => {
		if (open) setAssignments({});
	}, [open, sourceBatchId]);

	// The source's own activity first (a move between two of its batches), then the rest in order.
	const destinations = useMemo<Activity[]>(
		() =>
			activities
				.filter((a) => a.isEnabled && a.code !== 'INTERNAL')
				.sort(
					(a, b) =>
						Number(b.id === sourceActivityId) - Number(a.id === sourceActivityId) ||
						(a.sortOrder ?? 99) - (b.sortOrder ?? 99)
				),
		[activities, sourceActivityId]
	);

	/** The batches that may receive every one of these groups, by activity. */
	const strictOptionsFor = useCallback(
		(groups: TransferGroup[]): DestinationOptions[] =>
			destinations.map((activity) => ({
				activity: {
					id: activity.id,
					name: activity.name,
					color: stageUi(activity.code).color,
					isSource: activity.id === sourceActivityId
				},
				batches: activity.batches
					.filter((b) => b.id !== sourceBatchId && batchAccepts(batchTypes, b, groups))
					// The batches whose type names the category first, then the general ones.
					.sort(
						(a, b) =>
							Number(isTypedFor(batchTypes, b)) - Number(isTypedFor(batchTypes, a)) ||
							a.name.localeCompare(b.name)
					)
			})),
		[destinations, batchTypes, sourceBatchId, sourceActivityId]
	);

	// No group means no category to fit: only what the type itself refuses is left out.
	const optionsFor = useCallback(
		(groups: TransferGroup[]): DestinationOptions[] => strictOptionsFor(atChute ? [] : groups),
		[strictOptionsFor, atChute]
	);

	// A mother goes with her untagged calf: her batch has to receive both.
	const strictOptionsByRow = useMemo(
		() =>
			new Map(
				rows.map((row) => [
					row.id,
					strictOptionsFor(withItsCalves(rows, row).map((animal) => groupOfRow(animal, targets)))
				])
			),
		[rows, targets, strictOptionsFor]
	);

	const optionsByRow = useMemo(
		() => (atChute ? new Map(rows.map((row) => [row.id, optionsFor([])])) : strictOptionsByRow),
		[atChute, rows, optionsFor, strictOptionsByRow]
	);

	// A batch that no longer fits the animal's target category is dropped: the cell is left empty.
	// One just created and not yet listed is kept until the activities come back.
	useEffect(() => {
		setAssignments((prev) => {
			let changed = false;
			const next = { ...prev };

			Object.entries(prev).forEach(([id, ref]) => {
				const listed = destinations.some((a) => a.batches.some((b) => b.id === ref.batchId));
				const allowed = optionsByRow.get(Number(id))?.some((o) => o.batches.some((b) => b.id === ref.batchId));

				if (listed && !allowed) {
					delete next[Number(id)];
					changed = true;
				}
			});

			return changed ? next : prev;
		});
	}, [optionsByRow, destinations]);

	const groups = useMemo(() => buildGroups(rows, chosen, targets, categories), [rows, chosen, targets, categories]);
	const moving = useMemo(() => rows.filter((r) => chosen.has(r.id)), [rows, chosen]);

	/** What was assigned, and for an untagged calf the batch of its mother. */
	const assignments = useMemo(() => {
		const result = { ...assigned };
		rows.forEach((row) => {
			if (row.motherId !== null && assigned[row.motherId]) result[row.id] = assigned[row.motherId];
		});

		return result;
	}, [rows, assigned]);

	const totals = useMemo(() => {
		const byActivity = new Map<number, ActivityTotals>();
		let missing = 0;

		moving.forEach((row) => {
			const ref = assignments[row.id];

			if (!ref) {
				missing += 1;
				return;
			}

			const entry = byActivity.get(ref.activityId) ?? {
				activityId: ref.activityId,
				activityName: ref.activityName,
				activityColor: ref.activityColor,
				batches: [],
				head: 0
			};
			const batch = entry.batches.find((b) => b.ref.batchId === ref.batchId);

			if (batch) batch.count += 1;
			else entry.batches.push({ ref, count: 1 });

			entry.head += 1;
			byActivity.set(ref.activityId, entry);
		});

		return { activities: [...byActivity.values()], missing };
	}, [moving, assignments]);

	const assign = (caravanIds: number[], ref: AssignedBatch | null) =>
		setAssignments((prev) => {
			const next = { ...prev };
			caravanIds.forEach((id) => {
				if (ref) next[id] = ref;
				else delete next[id];
			});
			return next;
		});

	/** Assigned batches that do not take the animal's category: dropped when the chute is turned off. */
	const unfitWithCategory = useMemo(
		() =>
			Object.entries(assigned).filter(
				([id, ref]) =>
					destinations.some((a) => a.batches.some((b) => b.id === ref.batchId)) &&
					!strictOptionsByRow.get(Number(id))?.some((o) => o.batches.some((b) => b.id === ref.batchId))
			).length,
		[assigned, strictOptionsByRow, destinations]
	);

	/** The code of a destination activity: a pregnant female to finishing is warned about. */
	const activityCodeOf = (activityId: number | undefined): string | null =>
		destinations.find((a) => a.id === activityId)?.code ?? null;

	return {
		assignments,
		unfitWithCategory,
		activityCodeOf,
		assign,
		optionsFor,
		optionsByRow,
		groups,
		moving,
		totals,
		ready: moving.length > 0 && totals.missing === 0
	};
}

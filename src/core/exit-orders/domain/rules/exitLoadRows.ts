import type { CalfAtFoot, CalfAtFootDecision, ExitOrder, ExitOrderLine } from '../entities/ExitOrder';
import type { ExitLoadMode, ExitRow, ExitTotals, PricedLine } from '../entities/ExitLoad';
import type { ExitLinePayload } from '../entities/ExitOrderPayloads';

/** The animals of an order as rows: those still pending for a load, all of them to edit it. */
export const linesToLoad = (order: ExitOrder, mode: ExitLoadMode): ExitOrderLine[] =>
	mode === 'execute' ? order.animals.filter((line) => line.status === 'PENDING') : order.animals;

/** A line of the order as a row; what the order does not say comes from the herd, when it is there. */
export const rowOfLine = (line: ExitOrderLine, herdRow: ExitRow | undefined): ExitRow => ({
	caravanId: line.caravan_id,
	label: line.label,
	categoryName: line.category?.name ?? null,
	batchId: line.from_batch?.id ?? herdRow?.batchId ?? null,
	batchName: line.from_batch?.name ?? herdRow?.batchName ?? null,
	activityName: line.activity?.name ?? herdRow?.activityName ?? null,
	isPregnant: line.was_pregnant ?? herdRow?.isPregnant ?? false,
	lastWeight: line.last_weight_kg ?? herdRow?.lastWeight ?? null,
	weight: '',
	leaves: true
});

/**
 * Adds the animals marked; one already in the load and unmarked is marked again. A whole batch
 * comes without its bulls away serving: they are listed unmarked, for the user to decide.
 */
export function addToLoad(current: ExitRow[], added: ExitRow[], fromBatch = false): ExitRow[] {
	const wanted = new Set(added.map((row) => row.caravanId));
	const present = new Set(current.map((row) => row.caravanId));
	const held = (row: ExitRow) => fromBatch && Boolean(row.servesIn);

	return [
		...current.map((row) => (wanted.has(row.caravanId) && !held(row) ? { ...row, leaves: true } : row)),
		...added.filter((row) => !present.has(row.caravanId)).map((row) => ({ ...row, leaves: !held(row) }))
	];
}

/** "Completar con el último peso": only the empty cells, never what was typed. */
export const withLastWeights = (rows: ExitRow[]): ExitRow[] =>
	rows.map((row) =>
		row.weight === '' && row.lastWeight != null && row.leaves ? { ...row, weight: String(row.lastWeight) } : row
	);

/** The calves at foot of each cow of the load that are not themselves in it. */
export function calvesByMother(calves: CalfAtFoot[], rows: ExitRow[]): Map<number, CalfAtFoot[]> {
	const inLoad = new Set(rows.map((row) => row.caravanId));
	const result = new Map<number, CalfAtFoot[]>();

	calves
		.filter((calf) => inLoad.has(calf.mother_id) && !inLoad.has(calf.calf_id))
		.forEach((calf) => result.set(calf.mother_id, [...(result.get(calf.mother_id) ?? []), calf]));

	return result;
}

const calvesLeaving = (
	row: ExitRow,
	calves: Map<number, CalfAtFoot[]>,
	decisions: Record<number, CalfAtFootDecision>
): number =>
	(decisions[row.caravanId] ?? 'WITH_MOTHER') === 'WITH_MOTHER' ? (calves.get(row.caravanId)?.length ?? 0) : 0;

export function totalsOf(
	rows: ExitRow[],
	priced: Map<number, PricedLine>,
	calves: Map<number, CalfAtFoot[]>,
	decisions: Record<number, CalfAtFootDecision>
): ExitTotals {
	const leaving = rows.filter((row) => row.leaves);
	const lines = leaving.map((row) => priced.get(row.caravanId));
	const calfCount = leaving.reduce((sum, row) => sum + calvesLeaving(row, calves, decisions), 0);

	return {
		heads: leaving.length + calfCount,
		calves: calfCount,
		weightKg: lines.reduce((sum, line) => sum + (line?.weightKg ?? 0), 0),
		weightEstimated: lines.some((line) => line?.estimated),
		amount: lines.reduce((sum, line) => sum + (line?.amount ?? 0), 0),
		withoutAmount: lines.filter((line) => line?.amount == null).length
	};
}

export function linesOf(
	rows: ExitRow[],
	priced: Map<number, PricedLine>,
	calves: Map<number, CalfAtFoot[]>,
	decisions: Record<number, CalfAtFootDecision>
): ExitLinePayload[] {
	return rows
		.filter((row) => row.leaves)
		.map((row) => {
			const line = priced.get(row.caravanId);
			// The server computes kg × $/kg itself (E7); a typed amount goes only when it cannot.
			const computes = line?.weightKg != null && line?.pricePerKg != null;

			return {
				caravan_id: row.caravanId,
				weight_kg: line?.weightKg ?? null,
				weight_estimated: line?.estimated ?? false,
				price_per_kg: line?.pricePerKg ?? null,
				amount: computes ? null : (line?.amount ?? null),
				calf_decision: calves.has(row.caravanId) ? (decisions[row.caravanId] ?? 'WITH_MOTHER') : null
			};
		});
}

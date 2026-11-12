import type { ActivityBatch } from '@/core/activities/domain/entities/Activity';

const KG = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });

/** Kilograms as the sheet prints them: whole kg, es-AR thousands separator (13.235). */
export const formatKg = (value: number): string => KG.format(Math.round(value));

/** Head in the batch: tagged caravans plus head received by count, still to identify. */
export const headOf = (batch: Pick<ActivityBatch, 'count' | 'pendingIdentificationCount'>): number =>
	batch.count + (batch.pendingIdentificationCount ?? 0);

/**
 * Caravans the average weight was NOT computed over. Zero when every caravan was weighed, or when
 * the API does not say how many were (then the sheet claims nothing about the coverage).
 */
export function unweighedCount(batch: Pick<ActivityBatch, 'count' | 'weighed_count'>): number {
	if (batch.weighed_count == null || batch.count <= 0) return 0;

	return Math.max(0, batch.count - batch.weighed_count);
}

export interface StageTotals {
	heads: number;
	/** Measured live weight of the stage. No average: mixing a bull and a weaned calf means nothing. */
	totalKg: number;
	lots: number;
}

export function stageTotals(batches: ActivityBatch[]): StageTotals {
	return batches.reduce<StageTotals>(
		(acc, b) => ({
			heads: acc.heads + headOf(b),
			totalKg: acc.totalKg + (b.total_weight != null && b.total_weight > 0 ? b.total_weight : 0),
			lots: acc.lots + 1
		}),
		{ heads: 0, totalKg: 0, lots: 0 }
	);
}

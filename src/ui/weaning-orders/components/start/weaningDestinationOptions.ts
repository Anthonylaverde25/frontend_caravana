import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { WeaningBatchOption } from './WeaningBatchSelectField';
import { TERMINAL_BATCH_TYPES } from '@/core/batch-types/domain/terminalBatchTypes';

/** Not a batch: the calves are weaned where they are. */
export const STAY_IN_PLACE_ID = -2;
export const STAY_IN_PLACE_LABEL = 'Quedan en su lote';

/** Batches that never receive weaned calves. */
const NOT_DESTINATIONS = [...TERMINAL_BATCH_TYPES, 'INTERNAL_CONSUMPTION'];

/**
 * Where weaned calves may go: a weaning batch is the recommended destination, listed first; any
 * other own working batch is allowed too, grouped by its activity (Cría, Recría, Invernada…) so the
 * operator sees which activity the weaning order will belong to. External batches and death or
 * consumption batches never.
 */
export function weaningDestinationOptions(batches: Batch[]): WeaningBatchOption[] {
	const own = batches.filter(
		(b) =>
			b.is_active &&
			b.farm_id == null &&
			b.provider_id == null &&
			!NOT_DESTINATIONS.includes(b.batch_type_code ?? '')
	);
	const toOption = (b: Batch, recommended: boolean): WeaningBatchOption => ({
		id: Number(b.id),
		name: b.name,
		caravans_count: b.caravans_count,
		is_confined: b.is_confined,
		activity: b.activity_name ?? null,
		group: recommended ? 'Lotes de destete (recomendado)' : `Otros lotes · ${b.activity_name ?? 'Sin actividad'}`
	});
	// Grouped lists need each group together: activities in their catalogue order, then by name.
	const byActivity = (a: Batch, b: Batch) =>
		(a.activity_id ?? Number.MAX_SAFE_INTEGER) - (b.activity_id ?? Number.MAX_SAFE_INTEGER) || a.name.localeCompare(b.name);

	return [
		...own.filter((b) => b.batch_type_code === 'WEANING').map((b) => toOption(b, true)),
		...own
			.filter((b) => b.batch_type_code !== 'WEANING')
			.sort(byActivity)
			.map((b) => toOption(b, false))
	];
}

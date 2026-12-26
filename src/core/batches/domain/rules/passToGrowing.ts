import { batchTypeAccepts } from '@/core/batch-types/domain/batchCategoryFit';
import type { BatchType } from '@/core/batch-types/domain/entities/BatchType';
import type { AnimalCategory } from '@/core/categories/domain/entities/AnimalCategory';
import type { Batch } from '../entities/Batch';
import type { HeiferDestination, PassToGrowingPayload } from '../entities/PassToGrowing';

export type PassTarget = 'EXISTING' | 'NEW';

export interface PassToGrowingForm {
	heiferIds: number[];
	destination: HeiferDestination | null;
	target: PassTarget | null;
	targetBatchId: number | null;
	name: string;
	isConfined: boolean | null;
	date: string;
}

/** The Recría batches of the paddock whose type takes heifers with that destination. */
export const growingBatchesFor = (
	destination: HeiferDestination | null,
	context: { batches: Batch[]; batchTypes: BatchType[]; paddockId: number; heifer: AnimalCategory | undefined }
): Batch[] => {
	const { batches, batchTypes, paddockId, heifer } = context;
	const replacement = heifer?.subcategories?.find((s) => s.code === 'REPOSICION');
	const subcategoryId = destination === 'REPLACEMENT' ? (replacement?.id ?? null) : null;
	const pairs = heifer ? [{ categoryId: heifer.id, subcategoryId, sex: 'H' as const }] : [];

	return batches.filter(
		(b) =>
			(b.activity_code ?? '').toUpperCase() === 'RECRIA' &&
			b.current_paddock?.id === paddockId &&
			batchTypeAccepts(batchTypes, b.batch_type_id, pairs)
	);
};

/** What is still missing, by the field of the API it belongs to, in the order of the window. */
export const passToGrowingProblems = (form: PassToGrowingForm, options: Batch[]): Record<string, string> => {
	const found: Record<string, string> = {};

	if (form.heiferIds.length === 0) found.caravan_ids = 'Elegí qué vaquillonas pasan.';

	if (form.destination === null) found.heifer_destination = 'Elegí qué destino tienen ahora las vaquillonas.';

	if (form.target === null) found.target = 'Elegí a qué lote pasan.';

	if (form.target === 'EXISTING' && !options.some((b) => b.id === form.targetBatchId))
		found.target_batch_id = 'Elegí el lote de Recría.';

	if (form.target === 'NEW' && form.name.trim() === '') found['new_batch.name'] = 'Poné el nombre del lote nuevo.';

	if (form.target === 'NEW' && form.isConfined === null)
		found['new_batch.is_confined'] = 'Elegí si está en corral o a campo.';

	if (!form.date) found.date = 'Indicá la fecha en que pasan.';

	return found;
};

/** Only of a form without problems. */
export const buildPassToGrowing = (form: PassToGrowingForm): PassToGrowingPayload => ({
	caravan_ids: form.heiferIds,
	date: form.date,
	target_batch_id: form.target === 'EXISTING' ? form.targetBatchId : null,
	new_batch: form.target === 'NEW' ? { name: form.name.trim(), is_confined: form.isConfined! } : null,
	heifer_destination: form.destination!
});

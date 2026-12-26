import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { CaravanEventRejectedError } from '@/core/caravans/domain/errors/CaravanErrors';
import { caravanRepository } from '../caravanRepository';
import type {
	CaravanCategoryOptions,
	ChangeCaravanCategoryPayload,
	ChangeCaravanCategoryResult
} from '@/core/caravans/domain/entities/CategoryChangeRequest';

/** The categories one caravan may take by hand, each with the cause it needs. */
export function useCaravanCategoryOptions(caravanId: number | null) {
	return useQuery<CaravanCategoryOptions>({
		queryKey: ['caravan-category-options', caravanId],
		queryFn: () => caravanRepository.getCategoryOptions(caravanId as number),
		enabled: caravanId != null
	});
}

/**
 * Changes the category of one or more caravans. A 422 carries caravan_ids.N errors for the
 * dialog to mark on each animal.
 */
export function useChangeCaravanCategory() {
	const queryClient = useQueryClient();

	return useMutation<ChangeCaravanCategoryResult[], CaravanEventRejectedError, ChangeCaravanCategoryPayload>({
		mutationFn: (payload: ChangeCaravanCategoryPayload) => caravanRepository.changeCategory(payload),
		onSuccess: (results) => {
			[
				'caravans',
				'caravans-summary',
				'batches',
				'batch',
				'batch-overview',
				'caravan-detail',
				'caravan-category-changes',
				'caravan-category-options',
				'castration-candidates',
				'activities',
				'batches-out-of-type',
				'males-at-risk'
			].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));

			const changed = results.filter((r) => r.changed).length;
			const unchanged = results.length - changed;
			const moved = results.filter((r) => r.moved);
			const outOfType = results.filter((r) => !r.fits_batch).length;
			const details = [
				unchanged > 0 ? `${unchanged} ya ${unchanged === 1 ? 'tenía' : 'tenían'} esa categoría.` : null,
				moved.length > 0 ? `${moved.length === 1 ? 'Pasó' : `Pasaron ${moved.length}`} a «${moved[0].batch_name}».` : null,
				outOfType > 0
					? `${outOfType === 1 ? 'Quedó 1 animal' : `Quedaron ${outOfType} animales`} fuera del tipo de su lote: figura${outOfType === 1 ? '' : 'n'} en pendientes.`
					: null
			].filter(Boolean);
			toast.success(
				changed === 1 ? 'Categoría cambiada.' : `${changed} animales cambiaron de categoría.`,
				details.length > 0 ? { description: details.join(' ') } : undefined
			);
		}
	});
}

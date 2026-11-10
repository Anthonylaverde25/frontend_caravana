import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiCaravanRepository } from '@/core/caravans/infrastructure/repositories/ApiCaravanRepository';
import type {
	CaravanCategoryOptions,
	ChangeCaravanCategoryPayload
} from '@/core/caravans/domain/entities/CategoryChangeRequest';

const caravanRepository = new ApiCaravanRepository();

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

	return useMutation({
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
				'activities'
			].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));

			const changed = results.filter((r) => r.changed).length;
			const unchanged = results.length - changed;
			toast.success(
				changed === 1 ? 'Categoría cambiada.' : `${changed} animales cambiaron de categoría.`,
				unchanged > 0
					? { description: `${unchanged} ya ${unchanged === 1 ? 'tenía' : 'tenían'} esa categoría.` }
					: undefined
			);
		}
	});
}

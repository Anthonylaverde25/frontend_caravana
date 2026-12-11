import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { RegisterPaddockWeighingPayload } from '@/core/weighing/domain/entities/Weighing';
import { ApiWeighingOrderRepository } from '@/core/weighing/infrastructure/repositories/ApiWeighingOrderRepository';

const repository = new ApiWeighingOrderRepository();

/** Registers the weighing of every batch of a paddock in one pass; every view that shows weights is refreshed. */
export function useRegisterPaddockWeighing(paddockId: number | null) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (payload: RegisterPaddockWeighingPayload) =>
			repository.registerPaddockWeighing(paddockId ?? 0, payload),
		onSuccess: (order) => {
			[
				'paddocks',
				'paddock-weighing-composition',
				'batches',
				'batch',
				'activities',
				'batch-weight-history',
				'caravans',
				'caravans-summary',
				'caravan-weights',
				'batch-weighing-orders'
			].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
			const batches = new Set(order.category_averages.map((a) => a.batch_id)).size;
			toast.success(
				`Pesaje ${order.code} registrado: ${order.weighed_count} cabezas de ${batches} ${batches === 1 ? 'lote' : 'lotes'} · ${order.category_averages.length} promedios`
			);
		}
	});
}

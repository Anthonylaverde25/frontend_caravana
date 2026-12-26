import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { CaravanEventRejectedError } from '@/core/caravans/domain/errors/CaravanErrors';
import { caravanRepository } from '../caravanRepository';
import type { DehorningCandidates, RegisterDehorningPayload } from '@/core/caravans/domain/entities/Dehorning';

const DEHORNING_INVALIDATE_KEYS = [
	'dehorning-candidates',
	'caravans',
	'caravans-summary',
	'batches',
	'batch',
	'batch-overview',
	'caravan-detail',
	'caravan-datasheet',
	'activities'
] as const;

function invalidateDehorningQueries(queryClient: ReturnType<typeof useQueryClient>) {
	DEHORNING_INVALIDATE_KEYS.forEach((key) => {
		queryClient.invalidateQueries({ queryKey: [key] });
	});
}

/** Batch query of alive, on-farm male animals without active dehorning. */
export function useDehorningCandidates(batchId: number | null) {
	return useQuery<DehorningCandidates>({
		queryKey: ['dehorning-candidates', batchId],
		queryFn: () => caravanRepository.listDehorningCandidates(batchId as number),
		enabled: batchId != null && batchId > 0
	});
}

/** Registers dehorning for one or more male animals without changing categories. */
export function useRegisterDehorning() {
	const queryClient = useQueryClient();

	return useMutation<void, CaravanEventRejectedError, RegisterDehorningPayload>({
		mutationFn: (payload: RegisterDehorningPayload) => caravanRepository.registerDehorning(payload),
		onSuccess: (_, payload) => {
			invalidateDehorningQueries(queryClient);
			const count = payload.items.length;
			toast.success(count === 1 ? 'Descorne registrado.' : `${count} animales descornados.`);
		}
	});
}

/** Voids an active dehorning record while preserving the animal's current category. */
export function useVoidDehorning() {
	const queryClient = useQueryClient();

	return useMutation<void, CaravanEventRejectedError, { id: number; reason?: string | null }>({
		mutationFn: ({ id, reason }: { id: number; reason?: string | null }) =>
			caravanRepository.voidDehorning(id, reason),
		onSuccess: () => {
			invalidateDehorningQueries(queryClient);
			toast.success('Descorne anulado.');
		}
	});
}

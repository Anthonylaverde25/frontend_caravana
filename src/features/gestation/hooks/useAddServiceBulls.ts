import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useCompany } from '@/contexts/CompanyContext';
import type { AddBullsPayload, AddBullsReview } from '@/core/service-orders/domain/entities/ServiceOrderPayloads';
import type { ServiceOrderRejectedError } from '@/core/service-orders/domain/errors/ServiceOrderErrors';
import { serviceOrderRepository } from '../serviceOrderRepository';

/** What would happen if the bulls entered the running service, read again with every answer. */
export function useAddServiceBullsReview(orderId: number, entry: AddBullsPayload, enabled: boolean) {
	const { activeCompanyId } = useCompany();

	return useQuery<AddBullsReview, ServiceOrderRejectedError>({
		queryKey: ['service-orders', 'add-bulls-review', activeCompanyId, orderId, entry],
		queryFn: () => serviceOrderRepository.reviewAddedBulls(orderId, entry),
		staleTime: 0,
		retry: false,
		placeholderData: keepPreviousData,
		enabled: enabled && activeCompanyId != null && entry.male_caravan_ids.length > 0 && !!entry.date
	});
}

export function useAddServiceBulls() {
	const queryClient = useQueryClient();

	return useMutation<void, ServiceOrderRejectedError, { orderId: number; entry: AddBullsPayload }>({
		mutationFn: ({ orderId, entry }) => serviceOrderRepository.addBulls(orderId, entry),
		onSuccess: (_, { entry }) => {
			// The bulls, the batches they meet and their paddocks change with them.
			['service-orders', 'caravans', 'batches', 'batch', 'paddocks'].forEach((key) =>
				queryClient.invalidateQueries({ queryKey: [key] })
			);
			toast.success(entry.male_caravan_ids.length === 1 ? 'Toro agregado al servicio' : 'Toros agregados al servicio');
		}
	});
}

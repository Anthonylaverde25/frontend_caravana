import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import type { StartBatchServicePayload, StartedBatchService } from '@/core/service-orders/domain/entities/BatchService';
import { ServiceOrderRejectedError } from '@/core/service-orders/domain/errors/ServiceOrderErrors';
import { serviceOrderRepository } from '@/features/gestation/serviceOrderRepository';
import { MALES_AT_RISK_KEY } from '@/features/male-exposure/useMalesAtRisk';

/** successMessage replaces the default note, e.g. for bulls let out on a whole paddock. */
export function useStartBatchService(batchId?: number, successMessage?: string) {
	const queryClient = useQueryClient();
	const { enqueueSnackbar } = useSnackbar();

	return useMutation<
		StartedBatchService,
		ServiceOrderRejectedError,
		StartBatchServicePayload & { id?: number }
	>({
		mutationFn: async ({ id, ...service }) => {
			const targetId = id ?? batchId;

			if (!targetId) throw new ServiceOrderRejectedError(null);

			return serviceOrderRepository.startOnBatch(targetId, service);
		},
		onSuccess: (order) => {
			const started =
				order?.service_method === 'AI' ? 'Servicio de IA iniciado sobre el lote' : 'Servicio iniciado sobre el lote';
			enqueueSnackbar(successMessage ?? started, { variant: 'success' });
			// The service takes a place: the paddock cards show it (P18). Whoever was set aside no longer lives there.
			['batches', 'service-orders', 'caravans', 'gestation', 'paddocks', MALES_AT_RISK_KEY].forEach((key) =>
				queryClient.invalidateQueries({ queryKey: [key] })
			);
		},
		onError: (refusal) => enqueueSnackbar(refusal.reason || 'Error al iniciar el servicio', { variant: 'error' })
	});
}

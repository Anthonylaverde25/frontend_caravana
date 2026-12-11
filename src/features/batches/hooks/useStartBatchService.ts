import { useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useSnackbar } from 'notistack';

/**
 * Starts a service on an operational Cría batch. No batch is created: the service is an order
 * over the batch, the females stay and the bulls join them.
 */
export interface StartBatchServicePayload {
  /** AI (semen S-B): no bulls, females picked one by one, semen planned per female. */
  service_method?: 'NATURAL' | 'AI';
  planned_semen?: Array<{ female_caravan_id: number; item_id: number | null }>;
  male_caravan_ids: number[];
  /** Only for controlled service / AI: natural service exposes every empty female of the batch. */
  selected_female_caravan_ids?: number[];
  target_bull_ratio?: number;
  planned_start_date: string;
  planned_end_date?: string;
  service_type?: 'single' | 'multi' | 'rotation';
  is_controlled_service?: boolean;
  female_sire_assignments?: Array<{ female_caravan_id: number; assigned_male_caravan_id: number }>;
  observations?: string;
  /** Include the females that would not rest enough after calving before the service ends. */
  accept_not_rested?: boolean;
  /** Where the bulls go out (Potreros P12): a paddock, a place not registered, or where the batch is. */
  paddock_id?: number | null;
  unregistered_place?: 1;
  served_batch_ids?: number[];
  /** The answer to each group of the place review. */
  place_decisions?: Array<{ group: string; action: string; destination_batch_id?: number; destination_paddock_id?: number; reason?: string }>;
}

/** successMessage replaces the default note, e.g. for bulls let out on a whole paddock. */
export function useStartBatchService(batchId?: number, successMessage?: string) {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();

  return useMutation({
    mutationFn: async ({
      id,
      ...payload
    }: StartBatchServicePayload & { id?: number }) => {
      const targetId = id ?? batchId;
      if (!targetId) throw new Error('ID de lote requerido para iniciar servicio');
      const response = await axiosInstance.post(`/batches/${targetId}/start-service`, payload);
      return response.data;
    },
    onSuccess: (order: { service_method?: string }) => {
      enqueueSnackbar(successMessage ?? (order?.service_method === 'AI' ? 'Servicio de IA iniciado sobre el lote' : 'Servicio iniciado sobre el lote'), { variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      queryClient.invalidateQueries({ queryKey: ['service-orders'] });
      queryClient.invalidateQueries({ queryKey: ['caravans'] });
      queryClient.invalidateQueries({ queryKey: ['gestation'] });
      // The service takes a place: the paddock cards show it (P18).
      queryClient.invalidateQueries({ queryKey: ['paddocks'] });
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Error al iniciar el servicio';
      enqueueSnackbar(msg, { variant: 'error' });
    },
  });
}

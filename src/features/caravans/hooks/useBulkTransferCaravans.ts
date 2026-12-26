import { useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { toast } from 'sonner';
import type { WeaningType } from '@/features/weaning-orders/types';
import { MotherCalfSeparationError } from '@/core/transfer-orders/domain/errors/TransferErrors';
import { tellingSeparation } from '@/core/transfer-orders/infrastructure/tellingSeparation';

/** Destination batch created in the same transaction as the transfer. */
export interface NewTransferBatchPayload {
  name: string;
  activity_id?: number;
  batch_type_id?: number;
  is_confined?: boolean;
  farm_id?: number | null;
}

export interface BulkTransferCaravansPayload {
  caravanIds: number[];
  /** Mutually exclusive with `newBatch`. */
  targetBatchId?: number | null;
  newBatch?: NewTransferBatchPayload | null;
  reason?: string | null;
  movementDate?: string | null;
  /** The kind of weaning of the calves the move parts from their mothers, chosen by the user. */
  weaningType?: WeaningType | null;
}

export interface BulkTransferCaravansResponse {
  transferred_count: number;
  target_batch_id: number;
  target_batch_name: string;
}

/**
 * useBulkTransferCaravans
 *
 * Hook to transfer multiple caravans to another batch or auto-assign to the system Reserve Batch.
 * Sends a POST request to /caravans/bulk-transfer.
 */
export function useBulkTransferCaravans() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: BulkTransferCaravansPayload): Promise<BulkTransferCaravansResponse> => {
      const response = await tellingSeparation(() =>
        axiosInstance.post('/caravans/bulk-transfer', {
          caravan_ids: payload.caravanIds,
          target_batch_id: payload.targetBatchId || null,
          new_batch: payload.newBatch || null,
          reason: payload.reason || null,
          movement_date: payload.movementDate || null,
          weaning_type: payload.weaningType ?? null,
        })
      );
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['caravans'] });
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      queryClient.invalidateQueries({ queryKey: ['batch'] });
      queryClient.invalidateQueries({ queryKey: ['batches-out-of-type'] });
      queryClient.invalidateQueries({ queryKey: ['males-at-risk'] });
      queryClient.invalidateQueries({ queryKey: ['batch-weight-history'] });
      queryClient.invalidateQueries({ queryKey: ['caravan-movements'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      // A female entering or leaving a service batch opens or closes her exposure to its bulls.
      queryClient.invalidateQueries({ queryKey: ['service-orders'] });
      toast.success(`Se transfirieron ${data.transferred_count} animales a "${data.target_batch_name}" correctamente`);
    },
    onError: (error: any) => {
      // Parting mothers from their calves is answered with a question, not an error.
      if (error instanceof MotherCalfSeparationError) return;

      console.error('Error in useBulkTransferCaravans:', error);
      const msg = error.response?.data?.message || 'Error al transferir los animales';
      toast.error(msg);
    }
  });
}

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import axiosInstance from '@/utils/axios';
import { ExecuteWeaningOrderBody, WeaningOrder, WeaningResult, weaningOrderErrorMessage } from '../types';
import { weaningOrderRepository } from '../weaningOrderRepository';
import { WEANING_ORDERS_KEY } from './useWeaningOrders';

/** Every change to an order can change the list, the detail and, once calves are weaned, the herd. */
export const useInvalidateWeaningOrders = () => {
  const queryClient = useQueryClient();

  return (alsoLivestock = false) => {
    queryClient.invalidateQueries({ queryKey: [WEANING_ORDERS_KEY] });
    // A weaning order commits calves: the births list marks them.
    queryClient.invalidateQueries({ queryKey: ['births-history'] });
    // Executing or closing one may record deviations from its plan.
    queryClient.invalidateQueries({ queryKey: ['weaning-deviations'] });

    if (alsoLivestock) {
      // Calves weaned without weight open their pending weighing.
      ['caravans', 'batches', 'batch', 'activities', 'batch-weight-history', 'caravan-movements', 'milestone-weighings'].forEach((key) =>
        queryClient.invalidateQueries({ queryKey: [key] })
      );
    }
  };
};

/** Draft → issued: from here it commits calves and can be printed and executed. */
export function useIssueWeaningOrder() {
  const invalidate = useInvalidateWeaningOrders();

  return useMutation({
    mutationFn: (id: number): Promise<WeaningOrder> => weaningOrderRepository.issue(id),
    onSuccess: (order) => {
      invalidate();
      toast.success(`Orden ${order.code} emitida`);
    },
    onError: (error) => toast.error(weaningOrderErrorMessage(error, 'No se pudo emitir la orden'))
  });
}

/** Stamps `printed_at`. Silent: printing is the operator's act, this only records it. */
export function useMarkWeaningOrderPrinted() {
  const invalidate = useInvalidateWeaningOrders();

  return useMutation({
    mutationFn: async (id: number): Promise<WeaningOrder> =>
      (await axiosInstance.post<WeaningOrder>(`/weaning-orders/${id}/printed`)).data,
    onSuccess: () => invalidate()
  });
}

export function useCancelWeaningOrder() {
  const invalidate = useInvalidateWeaningOrders();

  return useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string | null }): Promise<WeaningOrder> =>
      (await axiosInstance.post<WeaningOrder>(`/weaning-orders/${id}/cancel`, { reason })).data,
    onSuccess: (order, variables) => {
      invalidate();
      toast.success(variables.reason ? `Orden ${order.code} anulada` : `Borrador ${order.code} descartado`);
    },
    onError: (error) => toast.error(weaningOrderErrorMessage(error, 'No se pudo anular la orden'))
  });
}

export function useCloseIncompleteWeaningOrder() {
  const invalidate = useInvalidateWeaningOrders();

  return useMutation({
    mutationFn: async ({
      id,
      reason,
      completed_by_employee_id
    }: {
      id: number;
      reason: string;
      completed_by_employee_id?: number | null;
    }): Promise<WeaningOrder> =>
      (
        await axiosInstance.post<WeaningOrder>(`/weaning-orders/${id}/close-incomplete`, {
          reason,
          ...(completed_by_employee_id !== undefined ? { completed_by_employee_id } : {})
        })
      ).data,
    onSuccess: (order) => {
      invalidate();
      toast.success(`Orden ${order.code} cerrada incompleta`);
    },
    onError: (error) => toast.error(weaningOrderErrorMessage(error, 'No se pudo cerrar la orden'))
  });
}

/** Assigns or clears the responsible staff member for an active weaning order. */
export function useAssignWeaningOrder() {
  const invalidate = useInvalidateWeaningOrders();

  return useMutation({
    mutationFn: async ({ id, employee_id }: { id: number; employee_id: number | null }): Promise<WeaningOrder> =>
      (await axiosInstance.patch<WeaningOrder>(`/weaning-orders/${id}/assignee`, { employee_id })).data,
    onSuccess: (order) => {
      invalidate();
      toast.success(
        order.assignee?.name
          ? `Responsable actualizado: ${order.assignee.name}`
          : `Orden ${order.code} marcada como sin asignar`
      );
    },
    onError: (error) => toast.error(weaningOrderErrorMessage(error, 'No se pudo actualizar el responsable'))
  });
}

/** Records that a firm weaning order was communicated via WhatsApp to a staff member. */
export function useRecordWeaningOrderWhatsAppNotification() {
  const invalidate = useInvalidateWeaningOrders();

  return useMutation({
    mutationFn: async ({ id, employee_id }: { id: number; employee_id: number }): Promise<WeaningOrder> =>
      (await axiosInstance.post<WeaningOrder>(`/weaning-orders/${id}/whatsapp-notified`, { employee_id })).data,
    onSuccess: () => invalidate(),
    onError: (error) => toast.error(weaningOrderErrorMessage(error, 'No se pudo registrar el envío por WhatsApp'))
  });
}

/** What an execution did, whichever screen asked for it. */
export const announceExecution = ({ weaning_order: order, warnings }: WeaningResult) => {
  toast.success(
    order
      ? `Orden ${order.code} ${order.status === 'EXECUTED' ? 'ejecutada' : 'ejecutada en parte'}: ${order.weaned_now} crías destetadas`
      : 'Destete registrado'
  );
  (warnings ?? []).slice(0, 4).forEach((warning) => toast.warning(warning.message));
};

/**
 * "Ejecutar orden" from the screen: the server weans the ORDER's pending calves, through the same
 * channel a scanned DEST-01 sheet uses.
 */
export function useExecuteWeaningOrder() {
  const invalidate = useInvalidateWeaningOrders();

  return useMutation({
    mutationFn: ({ id, body }: { id: number; body?: ExecuteWeaningOrderBody }): Promise<WeaningResult> =>
      weaningOrderRepository.execute(id, body),
    onSuccess: (result) => {
      invalidate(true);
      announceExecution(result);
    }
  });
}

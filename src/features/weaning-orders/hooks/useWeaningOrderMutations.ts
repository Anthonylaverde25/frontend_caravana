import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import axiosInstance from '@/utils/axios';
import {
  EmitWeaningOrderPayload,
  ExecuteWeaningOrderBody,
  RegisterWeaningPayload,
  RegisterWeaningResult,
  WeaningOrder,
  WeaningResult,
  hasWeaningRowProblems,
  ordersByActivityText,
  weaningOrderErrorMessage
} from '../types';
import { WEANING_ORDERS_KEY } from './useWeaningOrders';

/** Every change to an order can change the list, the detail and, once calves are weaned, the herd. */
const useInvalidateOrders = () => {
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

/** "Guardar borrador" or "Crear y emitir". */
export function useCreateWeaningOrder() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async (payload: EmitWeaningOrderPayload): Promise<WeaningOrder> =>
      (await axiosInstance.post<WeaningOrder>('/weaning-orders', payload)).data,
    onSuccess: (order) => {
      invalidate();

      // Calves sent to batches of two activities are one order per activity.
      if (order.related_orders?.length) {
        const orders = ordersByActivityText(order, order.related_orders);
        toast.success(order.status === 'DRAFT' ? `Borradores ${orders} guardados: una orden por actividad` : `Órdenes ${orders} emitidas: una por actividad`, { duration: 10000 });
        return;
      }

      toast.success(order.status === 'DRAFT' ? `Borrador ${order.code} guardado` : `Orden ${order.code} emitida`);
    },
    // Refused calf by calf: the grid marks each one, the toast would only repeat it.
    onError: (error) => !hasWeaningRowProblems(error) && toast.error(weaningOrderErrorMessage(error, 'No se pudo crear la orden de destete'))
  });
}

/** "Guardar cambios" on a draft. */
export function useUpdateWeaningOrderDraft() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: EmitWeaningOrderPayload }): Promise<WeaningOrder> =>
      (await axiosInstance.put<WeaningOrder>(`/weaning-orders/${id}`, payload)).data,
    onSuccess: (order) => {
      invalidate();
      toast.success(`Borrador ${order.code} actualizado`);
    },
    onError: (error) => !hasWeaningRowProblems(error) && toast.error(weaningOrderErrorMessage(error, 'No se pudo guardar el borrador'))
  });
}

/** "Registrar destete": the weaning already happened; the order is born executed. */
export function useRegisterWeaning() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async (payload: RegisterWeaningPayload): Promise<RegisterWeaningResult> =>
      (await axiosInstance.post<RegisterWeaningResult>('/weaning-orders/register', payload)).data,
    onSuccess: ({ order, related_orders: related = [], warnings }) => {
      invalidate(true);
      toast.success(
        related.length
          ? `Destete registrado en ${related.length + 1} órdenes, una por actividad: ${ordersByActivityText(order, related)}`
          : `Destete ${order.code} registrado: ${order.weaned_head_count} crías destetadas`,
        related.length ? { duration: 10000 } : undefined
      );
      warnings.forEach((warning) => toast.warning(warning.message, { duration: 10000 }));
    },
    onError: (error) => !hasWeaningRowProblems(error) && toast.error(weaningOrderErrorMessage(error, 'No se pudo registrar el destete'))
  });
}

/** Draft → issued: from here it commits calves and can be printed and executed. */
export function useIssueWeaningOrder() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async (id: number): Promise<WeaningOrder> =>
      (await axiosInstance.post<WeaningOrder>(`/weaning-orders/${id}/issue`)).data,
    onSuccess: (order) => {
      invalidate();
      toast.success(`Orden ${order.code} emitida`);
    },
    onError: (error) => toast.error(weaningOrderErrorMessage(error, 'No se pudo emitir la orden'))
  });
}

/** Stamps `printed_at`. Silent: printing is the operator's act, this only records it. */
export function useMarkWeaningOrderPrinted() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async (id: number): Promise<WeaningOrder> =>
      (await axiosInstance.post<WeaningOrder>(`/weaning-orders/${id}/printed`)).data,
    onSuccess: () => invalidate()
  });
}

export function useCancelWeaningOrder() {
  const invalidate = useInvalidateOrders();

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
  const invalidate = useInvalidateOrders();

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
  const invalidate = useInvalidateOrders();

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
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, employee_id }: { id: number; employee_id: number }): Promise<WeaningOrder> =>
      (await axiosInstance.post<WeaningOrder>(`/weaning-orders/${id}/whatsapp-notified`, { employee_id })).data,
    onSuccess: () => invalidate(),
    onError: (error) => toast.error(weaningOrderErrorMessage(error, 'No se pudo registrar el envío por WhatsApp'))
  });
}

/**
 * "Ejecutar orden" from the screen: the server weans the ORDER's pending calves, through the same
 * channel a scanned DEST-01 sheet uses.
 */
export function useExecuteWeaningOrder() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, body }: { id: number; body?: ExecuteWeaningOrderBody }): Promise<WeaningResult> =>
      (await axiosInstance.post<{ data: WeaningResult }>(`/weaning-orders/${id}/execute`, body ?? {})).data.data,
    onSuccess: (result) => {
      invalidate(true);
      const order = result.weaning_order;
      toast.success(
        order
          ? `Orden ${order.code} ${order.status === 'EXECUTED' ? 'ejecutada' : 'ejecutada en parte'}: ${order.weaned_now} crías destetadas`
          : 'Destete registrado'
      );
      (result.warnings ?? []).slice(0, 4).forEach((warning) => toast.warning(warning.message));
    }
  });
}

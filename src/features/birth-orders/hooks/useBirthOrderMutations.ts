import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import axiosInstance from '@/utils/axios';
import {
  BirthOrder,
  BirthResult,
  EmitBirthOrderPayload,
  ExecuteBirthOrderBody,
  RegisterBirthsPayload,
  RegisterBirthsResult,
  birthOrderErrorMessage
} from '../types';
import { BIRTH_ORDERS_KEY } from './useBirthOrders';

/** Every change to an order can change the list, the detail and, once calves are born, the herd. */
const useInvalidateOrders = () => {
  const queryClient = useQueryClient();

  return (alsoLivestock = false) => {
    queryClient.invalidateQueries({ queryKey: [BIRTH_ORDERS_KEY] });

    if (alsoLivestock) {
      ['caravans', 'batches', 'batch', 'activities', 'births-history', 'batch-weight-history', 'paternity', 'gestation-dashboard', 'milestone-weighings'].forEach((key) =>
        queryClient.invalidateQueries({ queryKey: [key] })
      );
    }
  };
};

const toastWarnings = (result: BirthResult) =>
  (result.warnings ?? []).slice(0, 4).forEach((warning) => toast.warning(warning.message, { duration: 8000 }));

/** "Guardar borrador" or "Crear y emitir". */
export function useCreateBirthOrder() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async (payload: EmitBirthOrderPayload): Promise<BirthOrder> =>
      (await axiosInstance.post<BirthOrder>('/birth-orders', payload)).data,
    onSuccess: (order) => {
      invalidate();
      toast.success(order.status === 'DRAFT' ? `Borrador ${order.code} guardado` : `Orden ${order.code} emitida`);
    },
    onError: (error) => toast.error(birthOrderErrorMessage(error, 'No se pudo crear la orden de parición'))
  });
}

/** "Guardar cambios" on a draft. */
export function useUpdateBirthOrderDraft() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: EmitBirthOrderPayload }): Promise<BirthOrder> =>
      (await axiosInstance.put<BirthOrder>(`/birth-orders/${id}`, payload)).data,
    onSuccess: (order) => {
      invalidate();
      toast.success(`Borrador ${order.code} actualizado`);
    },
    onError: (error) => toast.error(birthOrderErrorMessage(error, 'No se pudo guardar el borrador'))
  });
}

/**
 * "Registrar partos": the calvings already happened. The free females go into a new order, born
 * executed; the ones an open order holds are registered in it. Row errors stay on the grid.
 */
export function useRegisterBirths() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async (payload: RegisterBirthsPayload): Promise<RegisterBirthsResult> =>
      (await axiosInstance.post<RegisterBirthsResult>('/birth-orders/register', payload)).data,
    onSuccess: (result) => {
      invalidate(true);
      result.orders.forEach((order) => {
        toast.success(`${order.code}${order.created ? '' : ' (orden existente)'}: ${order.message}`);
        order.warnings.slice(0, 4).forEach((warning) => toast.warning(warning.message, { duration: 8000 }));
      });
    },
    onError: (error) => toast.error(birthOrderErrorMessage(error, 'No se pudieron registrar los partos'))
  });
}

/** Draft → issued: from here it holds its females and can be printed and executed. */
export function useIssueBirthOrder() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async (id: number): Promise<BirthOrder> => (await axiosInstance.post<BirthOrder>(`/birth-orders/${id}/issue`)).data,
    onSuccess: (order) => {
      invalidate();
      toast.success(`Orden ${order.code} emitida`);
    },
    onError: (error) => toast.error(birthOrderErrorMessage(error, 'No se pudo emitir la orden'))
  });
}

/** Stamps `printed_at`. Silent: printing is the operator's act, this only records it. */
export function useMarkBirthOrderPrinted() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async (id: number): Promise<BirthOrder> => (await axiosInstance.post<BirthOrder>(`/birth-orders/${id}/printed`)).data,
    onSuccess: () => invalidate()
  });
}

export function useCancelBirthOrder() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string | null }): Promise<BirthOrder> =>
      (await axiosInstance.post<BirthOrder>(`/birth-orders/${id}/cancel`, { reason })).data,
    onSuccess: (order, variables) => {
      invalidate();
      toast.success(variables.reason ? `Orden ${order.code} anulada` : `Borrador ${order.code} descartado`);
    },
    onError: (error) => toast.error(birthOrderErrorMessage(error, 'No se pudo anular la orden'))
  });
}

export function useCloseIncompleteBirthOrder() {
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
    }): Promise<BirthOrder> =>
      (
        await axiosInstance.post<BirthOrder>(`/birth-orders/${id}/close-incomplete`, {
          reason,
          ...(completed_by_employee_id !== undefined ? { completed_by_employee_id } : {})
        })
      ).data,
    onSuccess: (order) => {
      invalidate();
      toast.success(`Orden ${order.code} cerrada incompleta`);
    },
    onError: (error) => toast.error(birthOrderErrorMessage(error, 'No se pudo cerrar la orden'))
  });
}

/** Assigns or clears the responsible staff member for an active birth order. */
export function useAssignBirthOrder() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, employee_id }: { id: number; employee_id: number | null }): Promise<BirthOrder> =>
      (await axiosInstance.patch<BirthOrder>(`/birth-orders/${id}/assignee`, { employee_id })).data,
    onSuccess: (order) => {
      invalidate();
      toast.success(
        order.assignee?.name
          ? `Responsable actualizado: ${order.assignee.name}`
          : `Orden ${order.code} marcada como sin asignar`
      );
    },
    onError: (error) => toast.error(birthOrderErrorMessage(error, 'No se pudo actualizar el responsable'))
  });
}

/** Records that a firm birth order was communicated via WhatsApp to a staff member. */
export function useRecordBirthOrderWhatsAppNotification() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, employee_id }: { id: number; employee_id: number }): Promise<BirthOrder> =>
      (await axiosInstance.post<BirthOrder>(`/birth-orders/${id}/whatsapp-notified`, { employee_id })).data,
    onSuccess: () => invalidate(),
    onError: (error) => toast.error(birthOrderErrorMessage(error, 'No se pudo registrar el envío por WhatsApp'))
  });
}

/**
 * "Ejecutar orden" from the screen: one round, through the same channel a scanned PAR-01 sheet
 * uses. Row errors come back for the grid to mark; they are not toasted.
 */
export function useExecuteBirthOrder() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, body }: { id: number; body: ExecuteBirthOrderBody }): Promise<BirthResult> =>
      (await axiosInstance.post<{ data: BirthResult }>(`/birth-orders/${id}/execute`, body)).data.data,
    onSuccess: (result) => {
      invalidate(true);
      const order = result.birth_order;
      toast.success(
        `Orden ${order.code} ${order.status === 'EXECUTED' ? 'completa' : 'parcial'}: ${result.live_count} parto(s), ${result.stillborn_count} nació(eron) muerto(s), ${result.perinatal_death_count} murió(eron) al pie` +
          (result.overdue_new_count > 0 ? `, ${result.overdue_new_count} parto(s) vencido(s) avisado(s)` : '')
      );
      toastWarnings(result);
    }
  });
}

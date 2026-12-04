import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import axiosInstance from '@/utils/axios';
import {
  EntryOrder,
  CorrectDteHeadCountPayload,
  EntryOrderResult,
  LoadDtePayload,
  ReceivePayload,
  RedistributePayload,
  RegisterEntryPayload,
  RegisterTripPayload,
  WriteOffPendingPayload,
  StoreEntryOrderPayload,
  TriReading,
  ReferenceMode,
  WeighingMode,
  entryOrderErrorMessage
} from '../types';
import { ENTRY_ORDERS_KEY } from './useEntryOrders';

/** "En espera de DTE" → "en espera de DTE": only the first letter, so acronyms keep their case. */
const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** Every change to an order can change the list and the detail; confirming or loading a DTE also the batches and the herd. */
const useInvalidateOrders = () => {
  const queryClient = useQueryClient();

  return (alsoLivestock = false) => {
    queryClient.invalidateQueries({ queryKey: [ENTRY_ORDERS_KEY] });

    if (alsoLivestock) {
      // A female entering or leaving a service batch opens or closes her exposure to its bulls.
      ['caravans', 'batches', 'batch', 'activities', 'batch-weight-history', 'caravan-movements', 'service-orders'].forEach((key) =>
        queryClient.invalidateQueries({ queryKey: [key] })
      );
    }
  };
};

/**
 * A "Ver orden" on the toast, so an order saved away from the tray (e.g. from the external
 * batches, where a draft has no batch to show yet) can be reached at once. The tray opens it itself.
 */
const useOpenOrderAction = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (orderId: number) =>
    pathname.startsWith('/entry-orders') ? undefined : { label: 'Ver orden', onClick: () => navigate(`/entry-orders?orderId=${orderId}`) };
};

/**
 * Where a confirmed purchase leaves its animals: the transit batch waiting for the DTE, its own
 * destinations, both, or nothing yet (decided at the reception).
 */
const awaitingNote = (order: EntryOrder): string => {
  const destinations = [...new Set(order.destinations.map((d) => d.batch.name).filter(Boolean))];
  const own =
    destinations.length === 1
      ? `entran directo a ${destinations[0]}`
      : `entran directo a ${destinations.length} lotes propios`;

  // "Definir al recibir": where they go is decided at the reception of each DTE.
  if (order.batch == null && destinations.length === 0) return 'En espera del DTE: el destino de los animales se define al recibir.';

  if (order.batch == null) return `En espera del DTE: los animales ${own}.`;

  if (destinations.length === 0) return `El lote ${order.batch_name} queda en espera del DTE.`;

  return `En espera del DTE: unos animales ${own} y el resto va al lote ${order.batch_name}.`;
};

const showWarnings = (result: EntryOrderResult) =>
  result.warnings.forEach((warning) => toast.warning(warning.message, { duration: 10000 }));

/**
 * "Guardar borrador" or "Confirmar compra". Errors are not toasted here: the form maps them to its
 * fields, and only what belongs to no field is shown by the caller.
 */
export function useCreateEntryOrder() {
  const invalidate = useInvalidateOrders();
  const openOrder = useOpenOrderAction();

  return useMutation({
    mutationFn: async (payload: StoreEntryOrderPayload): Promise<EntryOrderResult> =>
      (await axiosInstance.post<EntryOrderResult>('/entry-orders', payload)).data,
    onSuccess: (result) => {
      invalidate(result.order.status !== 'DRAFT');
      toast.success(
        result.order.status === 'DRAFT'
          ? `Borrador ${result.order.code} guardado`
          : `Orden ${result.order.code} creada. ${awaitingNote(result.order)}`,
        { action: openOrder(result.order.id), duration: 8000 }
      );
      showWarnings(result);
    }
  });
}

/** "Guardar cambios" on a draft, or "Confirmar compra" from it. */
export function useUpdateEntryOrderDraft() {
  const invalidate = useInvalidateOrders();
  const openOrder = useOpenOrderAction();

  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: StoreEntryOrderPayload }): Promise<EntryOrderResult> =>
      (await axiosInstance.put<EntryOrderResult>(`/entry-orders/${id}`, payload)).data,
    onSuccess: (result) => {
      invalidate(result.order.status !== 'DRAFT');
      toast.success(
        result.order.status === 'DRAFT'
          ? `Borrador ${result.order.code} actualizado`
          : `Orden ${result.order.code} confirmada. ${awaitingNote(result.order)}`,
        { action: openOrder(result.order.id), duration: 8000 }
      );
      showWarnings(result);
    }
  });
}

/** Draft → awaiting DTE: creates the transit batch, empty, when some animal has no destination. */
export function useConfirmEntryOrder() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async (id: number): Promise<EntryOrderResult> =>
      (await axiosInstance.post<EntryOrderResult>(`/entry-orders/${id}/confirm`)).data,
    onSuccess: (result) => {
      invalidate(true);
      toast.success(`Orden ${result.order.code} confirmada. ${awaitingNote(result.order)}`);
      showWarnings(result);
    },
    onError: (error) => toast.error(entryOrderErrorMessage(error, 'No se pudo confirmar la compra'))
  });
}

const heads = (n: number, one: string, many: string) => (n === 1 ? `1 ${one}` : `${n} ${many}`);

/**
 * "Cargar DTE": its head are in transit from now on. Header errors come back to the form; the
 * caller decides how to show them.
 */
export function useLoadEntryOrderDte() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: LoadDtePayload }): Promise<EntryOrderResult> =>
      (await axiosInstance.post<EntryOrderResult>(`/entry-orders/${id}/dtes`, payload)).data,
    onSuccess: (result, variables) => {
      invalidate(true);
      const pending = result.order.pending_dte_count;
      const moving = heads(variables.payload.head_count, 'cabeza en tránsito', 'cabezas en tránsito');
      toast.success(
        `DTE ${variables.payload.dte_number} cargado: ${moving}` +
          (pending > 0 ? `. ${pending === 1 ? 'Falta DTE para 1 cabeza' : `Falta DTE para ${pending} cabezas`}.` : '.')
      );
      showWarnings(result);
    }
  });
}

/** "Cargar DTE" on head that moved without it: also on a closed order. */
export function useAttachDteDocument() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, dteId, payload }: { id: number; dteId: number; payload: LoadDtePayload }): Promise<EntryOrderResult> =>
      (await axiosInstance.put<EntryOrderResult>(`/entry-orders/${id}/dtes/${dteId}/document`, payload)).data,
    onSuccess: (result, variables) => {
      invalidate(true);
      toast.success(`DTE ${variables.payload.dte_number} cargado en la orden ${result.order.code}.`);
      showWarnings(result);
    }
  });
}

/** "Recibir": the animals arrived. Row errors come back to the dialog. */
export function useReceiveEntryOrder() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: ReceivePayload }): Promise<EntryOrderResult> =>
      (await axiosInstance.post<EntryOrderResult>(`/entry-orders/${id}/receive`, payload)).data,
    onSuccess: (result, variables) => {
      invalidate(true);
      const caravans = variables.payload.animals.length;
      const counted = variables.payload.received_head_count;
      const missing = variables.payload.missing_head_count;
      const parts = [
        counted != null ? heads(counted, 'cabeza recibida', 'cabezas recibidas') : null,
        caravans > 0 ? heads(caravans, counted != null ? 'con caravana' : 'caravana cargada', counted != null ? 'con caravana' : 'caravanas cargadas') : null,
        missing > 0 ? heads(missing, 'cabeza no llegará', 'cabezas no llegarán') : null
      ].filter(Boolean);
      toast.success(
        `${parts.join(' · ')}. Orden ${result.order.code}: ${lowerFirst(result.order.status_label)}.`
      );
      showWarnings(result);
    }
  });
}

/**
 * "Editar distribución": where the animals go from now on. Those already received stay where they
 * are. Errors come back to the dialog.
 */
export function useRedistributeEntryOrder() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: RedistributePayload }): Promise<EntryOrderResult> =>
      (await axiosInstance.put<EntryOrderResult>(`/entry-orders/${id}/destinations`, payload)).data,
    onSuccess: (result) => {
      invalidate(true);
      toast.success(
        `Distribución de la orden ${result.order.code} actualizada: rige para lo que se reciba desde ahora.`
      );
      showWarnings(result);
    }
  });
}

/** "Dar de baja pendientes": head received without caravan that will never get one. */
export function useWriteOffPendingHeads() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: WriteOffPendingPayload }): Promise<EntryOrder> =>
      (await axiosInstance.post<EntryOrder>(`/entry-orders/${id}/pending-heads/write-off`, payload)).data,
    onSuccess: (order, variables) => {
      invalidate(true);
      toast.success(
        `${heads(variables.payload.head_count, 'cabeza dada de baja', 'cabezas dadas de baja')}. Orden ${order.code}: ${lowerFirst(order.status_label)}.`
      );
    }
  });
}

/** "Corregir cabezas": the head of a DTE were loaded wrong. Warnings say what it left behind. */
export function useCorrectDteHeadCount() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, dteId, payload }: { id: number; dteId: number; payload: CorrectDteHeadCountPayload }): Promise<EntryOrderResult> =>
      (await axiosInstance.patch<EntryOrderResult>(`/entry-orders/${id}/dtes/${dteId}`, payload)).data,
    onSuccess: (result, variables) => {
      invalidate(true);
      toast.success(`Cabezas corregidas: declara ${heads(variables.payload.head_count, 'cabeza', 'cabezas')}. Orden ${result.order.code}: ${lowerFirst(result.order.status_label)}.`);
      showWarnings(result);
    }
  });
}

/** Writes down what was agreed with the provider about an incident. */
export function useResolveEntryOrderIncident() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, incidentId, resolution }: { id: number; incidentId: number; resolution: string }): Promise<EntryOrder> =>
      (await axiosInstance.post<EntryOrder>(`/entry-orders/${id}/incidents/${incidentId}/resolve`, { resolution })).data,
    onSuccess: () => {
      invalidate();
      toast.success('Novedad resuelta');
    }
  });
}

/** Marks a deviation from the plan as seen, with an optional note. Nothing moves. */
export function useReviewEntryOrderDeviation() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, deviationId, note }: { id: number; deviationId: number; note: string | null }): Promise<EntryOrder> =>
      (await axiosInstance.post<EntryOrder>(`/entry-orders/${id}/deviations/${deviationId}/review`, { note })).data,
    onSuccess: () => {
      invalidate();
      toast.success('Desvío revisado');
    }
  });
}

/** "Registrar ingreso": the order, its batch and its DTE in one step. */
export function useRegisterEntry() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async (payload: RegisterEntryPayload): Promise<EntryOrderResult> =>
      (await axiosInstance.post<EntryOrderResult>('/entry-orders/register', payload)).data,
    onSuccess: (result) => {
      invalidate(true);
      const where = [
        ...new Set(
          result.order.dtes
            .flatMap((d) => d.animals ?? [])
            .map((a) => a.current_batch?.name)
            .filter(Boolean)
        )
      ];
      toast.success(
        `Ingreso ${result.order.code} registrado: ${heads(result.order.received_count, 'cabeza', 'cabezas')}` +
          (where.length > 0
            ? ` en ${where.join(', ')}`
            : result.order.batch_name
              ? ` en ${result.order.batch_name}`
              : '')
      );
      showWarnings(result);
    }
  });
}

/**
 * "Registrar viaje": another truck of a purchase on record, with its DTE and every caravan.
 */
export function useRegisterEntryTrip() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: RegisterTripPayload }): Promise<EntryOrderResult> =>
      (await axiosInstance.post<EntryOrderResult>(`/entry-orders/${id}/trips`, payload)).data,
    onSuccess: (result, variables) => {
      invalidate(true);
      const missing = variables.payload.missing_head_count;
      toast.success(
        `Viaje registrado en ${result.order.code}: ${heads(variables.payload.animals.length, 'caravana', 'caravanas')}` +
          (missing > 0 ? ` · ${heads(missing, 'cabeza no bajó', 'cabezas no bajaron')}` : '') +
          `. Orden ${lowerFirst(result.order.status_label)}.`
      );
      showWarnings(result);
    }
  });
}

/**
 * Issues the ING-03 receipt sheet of a DTE (replacing the one still out, if any). Answers the
 * order, with the new sheet last.
 */
export function useIssueReceiptSheet() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, dteId }: { id: number; dteId: number }): Promise<{ order: EntryOrder; sheet_number: number }> =>
      (await axiosInstance.post<{ order: EntryOrder; sheet_number: number }>(`/entry-orders/${id}/receipt-sheets`, { dte_id: dteId })).data,
    onSuccess: () => invalidate(),
    onError: (error) => toast.error(entryOrderErrorMessage(error, 'No se pudo generar la hoja de recepción'))
  });
}

/**
 * What a sheet not yet printed prints: how it is weighed (per animal or one average) and how its
 * lines name breed, coat and category (in words or by code).
 */
export function useConfigureReceiptSheet() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({
      id,
      sheetId,
      weighingMode,
      referenceMode
    }: {
      id: number;
      sheetId: number;
      weighingMode?: WeighingMode;
      referenceMode?: ReferenceMode;
    }): Promise<EntryOrder> =>
      (await axiosInstance.patch<EntryOrder>(`/entry-orders/${id}/receipt-sheets/${sheetId}`, { weighing_mode: weighingMode, reference_mode: referenceMode })).data,
    onSuccess: () => invalidate(),
    onError: (error) => toast.error(entryOrderErrorMessage(error, 'No se pudo cambiar la configuración de la hoja'))
  });
}

/** Stamps the sheet's `printed_at`. Silent, like the ING-02's. */
export function useMarkReceiptSheetPrinted() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, sheetId }: { id: number; sheetId: number }): Promise<EntryOrder> =>
      (await axiosInstance.post<EntryOrder>(`/entry-orders/${id}/receipt-sheets/${sheetId}/printed`)).data,
    onSuccess: () => invalidate()
  });
}

/** Stamps `printed_at`. Silent: printing is the operator's act, this only records it. */
export function useMarkEntryOrderPrinted() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async (id: number): Promise<EntryOrder> =>
      (await axiosInstance.post<EntryOrder>(`/entry-orders/${id}/printed`)).data,
    onSuccess: () => invalidate()
  });
}

export function useCancelEntryOrder() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string | null }): Promise<EntryOrder> =>
      (await axiosInstance.post<EntryOrder>(`/entry-orders/${id}/cancel`, { reason })).data,
    onSuccess: (order, variables) => {
      invalidate(true);
      toast.success(variables.reason ? `Orden ${order.code} anulada` : `Borrador ${order.code} descartado`);
    },
    onError: (error) => toast.error(entryOrderErrorMessage(error, 'No se pudo anular la orden'))
  });
}

export function useCloseIncompleteEntryOrder() {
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
    }): Promise<EntryOrder> =>
      (
        await axiosInstance.post<EntryOrder>(`/entry-orders/${id}/close-incomplete`, {
          reason,
          ...(completed_by_employee_id !== undefined ? { completed_by_employee_id } : {})
        })
      ).data,
    onSuccess: (order) => {
      invalidate(true);
      toast.success(`Orden ${order.code} cerrada incompleta`);
    },
    onError: (error) => toast.error(entryOrderErrorMessage(error, 'No se pudo cerrar la orden'))
  });
}

/** Assigns or clears the responsible staff member for an open entry order. */
export function useAssignEntryOrder() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, employee_id }: { id: number; employee_id: number | null }): Promise<EntryOrder> =>
      (await axiosInstance.patch<EntryOrder>(`/entry-orders/${id}/assignee`, { employee_id })).data,
    onSuccess: (order) => {
      invalidate();
      toast.success(
        order.assignee?.name
          ? `Responsable actualizado: ${order.assignee.name}`
          : `Orden ${order.code} marcada como sin asignar`
      );
    },
    onError: (error) => toast.error(entryOrderErrorMessage(error, 'No se pudo actualizar el responsable'))
  });
}

/** Records that a firm entry order was communicated via WhatsApp to a staff member. */
export function useRecordEntryOrderWhatsAppNotification() {
  const invalidate = useInvalidateOrders();

  return useMutation({
    mutationFn: async ({ id, employee_id }: { id: number; employee_id: number }): Promise<EntryOrder> =>
      (await axiosInstance.post<EntryOrder>(`/entry-orders/${id}/whatsapp-notified`, { employee_id })).data,
    onSuccess: () => invalidate(),
    onError: (error) => toast.error(entryOrderErrorMessage(error, 'No se pudo registrar el envío por WhatsApp'))
  });
}

/**
 * "Adjuntar TRI": the AI reads the caravans of the SENASA TRI (a photo per page, or a PDF). Only
 * reads; the caravans are reviewed in the reception before registering it.
 */
export function useReadTri() {
  return useMutation({
    mutationFn: async ({ orderId, files }: { orderId: number; files: File[] }): Promise<TriReading> => {
      const form = new FormData();
      files.forEach((file) => form.append('documents[]', file));

      return (await axiosInstance.post<TriReading>(`/entry-orders/${orderId}/tri`, form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 600000 })).data;
    }
  });
}

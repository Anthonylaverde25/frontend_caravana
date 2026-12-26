import { useCallback, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import type {
  Cact01Destination,
  Cact01Error,
  Cact01HeaderError,
  Cact01Metadata,
  Cact01Row,
  Cact01SuccessResult,
  Cact01ValidationErrors,
} from '../components/scan/types';
import type { TransferOrder } from '@/features/transfer-orders/types';
import { withWeaningAnswer } from '@/core/transfer-orders/application/withWeaningAnswer';
import { MotherCalfSeparationError } from '@/core/transfer-orders/domain/errors/TransferErrors';
import { tellingSeparation } from '@/core/transfer-orders/infrastructure/tellingSeparation';
import { useSeparationWeaning } from '@/ui/weaning-orders/components/separation/useSeparationWeaning';

type Cact01SendOutcome =
  | { kind: 'movement'; result: Cact01SuccessResult }
  | { kind: 'order'; order: TransferOrder };

/**
 * Errors keyed by row id instead of by position, so deleting or editing a row in the
 * repair screen does not shift the remaining messages onto the wrong animals.
 */
export interface Cact01RepairState {
  message: string;
  headerErrors: Cact01HeaderError[];
  rowErrorsById: Record<string, Cact01Error[]>;
  editedRowIds: Set<string>;
}

/** Laravel FormRequest 422 (`errors: {field: [msg]}`) as header errors of the repair screen. */
const fromFormRequestErrors = (errors: Record<string, string[]>): Cact01HeaderError[] =>
  Object.entries(errors).map(([field, messages]) => ({
    field: field.startsWith('destinations') ? 'destinations' : field,
    code: 'INVALID_FIELD',
    message: messages[0] ?? 'Dato inválido.',
  }));

const nullIfBlank = (value: string): string | null => value.trim() || null;

const numberOrNull = (value: string): number | null => {
  const clean = value.trim().replace(',', '.');

  return clean === '' || !Number.isFinite(Number(clean)) ? null : Number(clean);
};

export function useCact01Submission() {
  const queryClient = useQueryClient();
  const [repair, setRepair] = useState<Cact01RepairState | null>(null);
  const askWeaning = useSeparationWeaning();

  const send = useCallback(
    async (
      obtainOrder: boolean,
      metadata: Cact01Metadata,
      sourceBatchId: number | null,
      destinations: Cact01Destination[],
      rows: Cact01Row[],
      /** Where the order was born. Only reaches the notes of the movement, but it matters there. */
      origin: 'SHEET' | 'SCREEN' = 'SHEET',
      /**
       * The transfer order the sheet fulfils, once resolved from the code in its header. Null is
       * a valid answer: the order is not mandatory.
       */
      transferOrderId: number | null = null
    ): Promise<Cact01SendOutcome | null> => {
      const payload = {
        origin,
        transfer_order_id: transferOrderId,
        // What the paper carries, resolved or not. Blank: the server creates the order on
        // confirming. A code that did not resolve: the server rejects it instead. Obtaining an
        // order never sends it: the order is asked for precisely because that code found none.
        orden_transferencia: obtainOrder ? null : nullIfBlank(metadata.orden_transferencia),
        source_batch_id: sourceBatchId,
        fecha_movimiento: metadata.fecha_movimiento,
        actividad_origen: nullIfBlank(metadata.actividad_origen),
        // The id is what the backend validates every destination against; the text below is
        // only what the paper said, kept for the control message.
        actividad_destino_id: metadata.actividad_destino_id,
        actividad_destino: nullIfBlank(metadata.actividad_destino),
        sistema_manejo: nullIfBlank(metadata.sistema_manejo),
        total_cabezas: numberOrNull(metadata.total_cabezas),
        peso_total: numberOrNull(metadata.peso_total),
        responsable: nullIfBlank(metadata.responsable),
        observaciones: nullIfBlank(metadata.observaciones),
        // Destinations travel RESOLVED: the backend never looks a batch up by the name
        // read off paper.
        destinations: destinations.map((destination) => ({
          key: destination.key,
          target_batch_id: destination.mode === 'existing' ? destination.batchId : null,
          new_batch:
            destination.mode === 'new'
              ? {
                  name: destination.name.trim(),
                  activity_id: destination.activityId,
                  batch_type_id: destination.batchTypeId,
                  is_confined: destination.isConfined,
                }
              : null,
        })),
        // Every row is sent, blanks included: the backend reports errors by position in
        // this array.
        rows: rows.map((r) => ({
          caravana: r.caravana.trim(),
          peso_actual: numberOrNull(r.peso_actual),
          // Filled from the system, not read: sending it would "control" the animal against itself.
          // The sex is never sent: in a transfer it is the animal's, not the sheet's.
          categoria: r.systemFilled?.categoria ? null : nullIfBlank(r.categoria),
          dientes: nullIfBlank(r.dientes),
          destination_key: r.destination_key,
          manejo: nullIfBlank(r.manejo),
          cs_nueva: nullIfBlank(r.cs_nueva),
          observations: nullIfBlank(r.observations),
        })),
      };

      try {
        if (obtainOrder) {
          const response = await axiosInstance.post('/work-templates/cact-01/order', payload);
          setRepair(null);
          queryClient.invalidateQueries({ queryKey: ['transfer-orders'] });

          return { kind: 'order', order: response.data.data as TransferOrder };
        }

        const response = await withWeaningAnswer(
          (weaningType) =>
            tellingSeparation(() =>
              axiosInstance.post(
                '/work-templates/cact-01/process',
                weaningType ? { ...payload, weaning_type: weaningType } : payload
              )
            ),
          askWeaning
        );

        setRepair(null);
        queryClient.invalidateQueries({ queryKey: ['caravans'] });
        queryClient.invalidateQueries({ queryKey: ['batches'] });
        queryClient.invalidateQueries({ queryKey: ['activities'] });
        queryClient.invalidateQueries({ queryKey: ['batch-weight-history'] });
        queryClient.invalidateQueries({ queryKey: ['transfer-orders'] });

        return { kind: 'movement', result: response.data.data as Cact01SuccessResult };
      } catch (failure) {
        // A question left unanswered is one more error of the sheet, for the repair screen.
        const err = failure instanceof MotherCalfSeparationError ? failure.refusal : failure;
        const error = err as { response?: { status?: number; data?: { message?: string } } };
        const status = error.response?.status;
        const body = error.response?.data ?? {};

        if (status !== 422) {
          throw err;
        }

        const validation = body as Partial<Cact01ValidationErrors> & { errors?: Record<string, string[]> };
        const rowErrorsById: Record<string, Cact01Error[]> = {};

        (validation.row_errors ?? []).forEach((rowError) => {
          const row = rows[rowError.row_index];

          if (row) {
            rowErrorsById[row.id] = rowError.errors;
          }
        });

        const headerErrors = validation.errors
          ? fromFormRequestErrors(validation.errors)
          : (validation.header_errors ?? []);

        // A domain rejection without per-row detail still has to be shown on the repair screen.
        if (headerErrors.length === 0 && Object.keys(rowErrorsById).length === 0) {
          headerErrors.push({
            field: 'general',
            code: 'DOMAIN_ERROR',
            message: body.message ?? 'La planilla fue rechazada.',
          });
        }

        setRepair({
          message: body.message ?? 'La planilla tiene errores. Corríjalos antes de confirmar.',
          headerErrors,
          rowErrorsById,
          editedRowIds: new Set(),
        });

        return null;
      }
    },
    [queryClient, askWeaning]
  );

  const markRowEdited = useCallback((rowId: string) => {
    setRepair((prev) => {
      if (!prev || prev.editedRowIds.has(rowId)) return prev;

      const editedRowIds = new Set(prev.editedRowIds);
      editedRowIds.add(rowId);

      return { ...prev, editedRowIds };
    });
  }, []);

  const clearRepair = useCallback(() => setRepair(null), []);

  type SendArgs = Parameters<typeof send> extends [boolean, ...infer Rest] ? Rest : never;

  /** "Confirmar movimiento": moves the animals. Null when the sheet went to the repair screen. */
  const submit = useCallback(
    async (...args: SendArgs): Promise<Cact01SuccessResult | null> => {
      const outcome = await send(false, ...args);

      return outcome?.kind === 'movement' ? outcome.result : null;
    },
    [send]
  );

  /**
   * "Obtener orden de transferencia": the code on paper found no order, and one is generated
   * from the sheet — checked exactly as confirming it would be — without moving anything. Null
   * when the sheet went to the repair screen.
   */
  const obtainOrder = useCallback(
    async (...args: SendArgs): Promise<TransferOrder | null> => {
      const outcome = await send(true, ...args);

      return outcome?.kind === 'order' ? outcome.order : null;
    },
    [send]
  );

  return { repair, submit, obtainOrder, markRowEdited, clearRepair };
}

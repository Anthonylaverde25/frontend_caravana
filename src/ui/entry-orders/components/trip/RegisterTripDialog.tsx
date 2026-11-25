import React, { useEffect, useMemo } from 'react';
import { useRegisterEntryTrip } from '@/features/entry-orders/hooks/useEntryOrderMutations';
import { entryOrderApiError, type EntryOrder, type EntryOrderDte } from '@/features/entry-orders/types';
import DteEntryForm from '../dte/DteEntryForm';
import { type DteDraft, useDteDraft } from '../dte/useDteDraft';
import ReceiveWithCaravansDialog from '../reception/ReceiveWithCaravansDialog';
import type { ReceptionSender } from '../reception/useDteReception';

interface RegisterTripDialogProps {
  order: EntryOrder;
  /** The DTE of the trip when it was loaded before (its head in transit); null to write it here. */
  dte: EntryOrderDte | null;
  onClose: () => void;
  onDone: (orderId: number) => void;
}

const DTE_FIELDS = ['dte_number', 'dte_date', 'head_count', 'observations', 'excess_reason'];

/** The DTE being written, as the reception reads one already loaded: all its head still to come off. */
const draftDte = (draft: DteDraft): EntryOrderDte => ({
  id: 0,
  dte_number: draft.dteNumber.trim() || null,
  dte_date: draft.dteDate || null,
  head_count: draft.heads,
  received_count: 0,
  missing_head_count: 0,
  caravaned_count: 0,
  uncaravaned_count: 0,
  pending_by_batch: [],
  heads_received_at: null,
  written_off_head_count: 0,
  to_identify_count: draft.heads,
  pending_count: draft.heads,
  excess_count: 0,
  accounted_count: 0,
  observations: null,
  loaded_by: null,
  created_at: null
});

/**
 * "Registrar viaje", reached from "Registrar ingreso" when the provider has a purchase waiting for
 * livestock: another truck of it came off. The screen of "Recibir y registrar caravanas" on that
 * order — its troop, plan and weights — with the trip's DTE beside the grid, and the rule of a
 * registration: every animal that came off has its caravan. The DTE and the caravans are recorded
 * together, or nothing is.
 */
export const RegisterTripDialog: React.FC<RegisterTripDialogProps> = ({ order, dte, onClose, onDone }) => {
  const draft = useDteDraft();
  const registerTrip = useRegisterEntryTrip();
  const { reset } = draft;

  // The DTE of the next truck usually brings what the purchase still lacks.
  useEffect(() => {
    if (!dte) reset(order.undeclared_head_count);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order.id, dte?.id]);

  const writtenDte = useMemo(() => draftDte(draft), [draft.dteNumber, draft.dteDate, draft.heads]); // eslint-disable-line react-hooks/exhaustive-deps
  const tripDte = dte ?? writtenDte;

  const sender: ReceptionSender = {
    isPending: registerTrip.isPending,
    send: (payload, handlers) => {
      if (!dte && !draft.validate()) return;

      registerTrip.mutate(
        {
          id: order.id,
          payload: {
            dte_id: dte ? dte.id : null,
            dte: dte ? null : draft.payload(),
            received_at: payload.received_at,
            animals: payload.animals,
            missing_head_count: payload.missing_head_count,
            reason: payload.reason,
            tri_number: payload.tri_number,
            ...(payload.destinations ? { destinations: payload.destinations } : {}),
            destination_reason: payload.destination_reason
          }
        },
        {
          onSuccess: (result) => {
            handlers.onSuccess(result);
            onDone(order.id);
          },
          onError: (error) => {
            const headerErrors = entryOrderApiError(error)?.header_errors ?? [];
            draft.setHeaderErrors(headerErrors.filter((e) => DTE_FIELDS.includes(e.field)));
            handlers.onError(error);
          }
        }
      );
    }
  };

  return (
    <ReceiveWithCaravansDialog
      order={order}
      dte={tripDte}
      onClose={onClose}
      trip={{ sender, dteForm: dte ? null : <DteEntryForm draft={draft} pending={order.undeclared_head_count} stacked /> }}
    />
  );
};

export default RegisterTripDialog;

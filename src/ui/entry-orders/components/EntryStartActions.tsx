import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Button, Stack } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { EntryOrderResult } from '@/features/entry-orders/types';
import CreateExternalBatchDialog, { ExternalBatchDialogMode } from '@/ui/batches/components/external/CreateExternalBatchDialog';
import type { TripChoice } from '@/ui/batches/components/external/OpenPurchaseNotice';
import { useEntryOrder } from '@/features/entry-orders/hooks/useEntryOrders';
import RegisterTripDialog from './trip/RegisterTripDialog';
import type { RegisterEntryState } from '../views/RegisterEntryConfirmView';
import { useCan } from '@/features/access/useCan';
import { Permission } from '@/core/access/permissions';

interface EntryStartActionsProps {
  onSaved?: (result: EntryOrderResult) => void;
}

/**
 * The two ways a purchase of external livestock starts, wherever they are offered: the animals have
 * not arrived yet ("Nueva orden de ingreso") or they already did ("Registrar ingreso": the troop,
 * then the DTE, required, and the caravans on its confirmation page). When the provider has a
 * purchase waiting for livestock, "Registrar ingreso" may instead register this truck as a trip of it.
 */
export const EntryStartActions: React.FC<EntryStartActionsProps> = ({ onSaved }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const can = useCan();
  const [mode, setMode] = useState<ExternalBatchDialogMode | null>(null);
  const [trip, setTrip] = useState<TripChoice | null>(null);
  const { data: tripOrder } = useEntryOrder(trip?.order.id ?? null);

  // Starting a purchase is the purchases submodule's.
  if (!can(Permission.PURCHASES_WRITE)) {
    return null;
  }

  return (
    <>
      <Stack direction="row" spacing={1.5} alignItems="center">
        {/*
          "Registrar ingreso de hacienda externa" is out of the flow for now (25/11/2026): entries
          are worked only from "Nueva orden de ingreso". The modal, its confirmation and "Registrar
          viaje" stay in the code; the need is to be evaluated later
          (revisiones/entradas-salidas/12_registro_ingreso_y_asistente.md §8).
        <Button
          variant="outlined"
          onClick={() => setMode('register')}
          startIcon={<FuseSvgIcon size={18}>heroicons-outline:clipboard-document-check</FuseSvgIcon>}
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', px: 2 }}
        >
          Registrar ingreso
        </Button>
        */}
        <Button
          variant="contained"
          disableElevation
          onClick={() => setMode('order')}
          startIcon={<FuseSvgIcon size={18}>heroicons-outline:plus-circle</FuseSvgIcon>}
          sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '6px', px: 3 }}
        >
          Nueva orden de ingreso
        </Button>
      </Stack>

      <CreateExternalBatchDialog
        open={mode !== null}
        mode={mode ?? 'order'}
        onClose={() => setMode(null)}
        onSaved={onSaved}
        onContinue={(troop) => {
          setMode(null);
          navigate('/entry-orders/register/confirm', { state: { troop, backTo: location.pathname } satisfies RegisterEntryState });
        }}
        onTrip={(choice) => {
          setMode(null);
          setTrip(choice);
        }}
      />

      {trip && tripOrder && (
        <RegisterTripDialog
          order={tripOrder}
          dte={trip.dte ? (tripOrder.dtes.find((d) => d.id === trip.dte?.id) ?? null) : null}
          onClose={() => setTrip(null)}
          onDone={(orderId) => navigate(`/entry-orders?orderId=${orderId}`)}
        />
      )}
    </>
  );
};

export default EntryStartActions;

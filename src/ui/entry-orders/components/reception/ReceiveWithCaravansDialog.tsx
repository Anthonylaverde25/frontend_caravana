import React, { forwardRef, useEffect, useMemo, useState } from 'react';
import { Box, Dialog, Paper, Slide, Stack, Typography } from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import FullScreenEntryBar from '@/components/FullScreenEntryBar';
import type { EntryOrder, EntryOrderDte } from '@/features/entry-orders/types';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import DiscardChangesDialog from '../DiscardChangesDialog';
import EntryWeightsCard from '../entry-confirm/EntryWeightsCard';
import { useCategoryWeights } from '../entry-confirm/useCategoryWeights';
import FullReceptionSidebar from './FullReceptionSidebar';
import OrderTroopStrip from './OrderTroopStrip';
import ReceptionRowsSection from './ReceptionRowsSection';
import ExcessHeadsDialog from './ExcessHeadsDialog';
import PurchaseMismatchDialog from './PurchaseMismatchDialog';
import { type PurchaseMismatch, lineExcessesOf, purchaseMismatchOf } from '@/core/entry-orders/domain/rules/purchaseLineCheck';
import { sexCheckOf } from '@/core/entry-orders/domain/rules/sexCheck';
import TriAttachment from './TriAttachment';
import { type ReceptionSender, useDteReception } from './useDteReception';
import { troopContextOf } from '@/core/entry-orders/domain/rules/receptionRows';
import DestinationPaddockField from '@/ui/paddocks/components/shared/DestinationPaddockField';
import PendingDestinationPaddockDialog from '@/ui/paddocks/components/shared/PendingDestinationPaddockDialog';
import { useDestinationPaddocks } from '@/ui/paddocks/components/shared/useDestinationPaddocks';
import { receptionDestinationBatchIds } from './receptionPaddocks';
import { dteLabel } from '../entryOrderFormat';

/** The slide-up of the Material UI full-screen dialog. */
const SlideUp = forwardRef(function SlideUp(props: TransitionProps & { children: React.ReactElement }, ref: React.Ref<unknown>) {
  return <Slide direction="up" ref={ref} {...props} />;
});

/** "Registrar viaje": the reception is a registration, sent with its DTE to the trip endpoint. */
export interface TripSetup {
  /** The DTE of the trip being written, when it was not loaded before; shown beside the grid. */
  dteForm: React.ReactNode | null;
  sender: ReceptionSender;
}

interface ReceiveWithCaravansDialogProps {
  order: EntryOrder;
  /** The DTE being received or identified, or null when closed. */
  dte: EntryOrderDte | null;
  onClose: () => void;
  /** "Registrar viaje" from "Registrar ingreso": every animal that came off has its caravan. */
  trip?: TripSetup;
}

/**
 * The reception of an order with its caravans, on a full screen laid out like "Registrar ingreso":
 * the troop bought on top, a side column with the reception, the weights and the summary, and the
 * caravan grid — written, pasted or read from the TRI — taking the rest.
 *
 * "Recibir y registrar caravanas" receives a DTE and identifies its animals in one step: the head
 * confirmed against the DTE close it, a difference raises an incident. "Cargar caravanas" opens the
 * same screen on a DTE already received by count, to identify the head left without caravan.
 */
export const ReceiveWithCaravansDialog: React.FC<ReceiveWithCaravansDialogProps> = ({ order, dte, onClose, trip }) => {
  const paddocks = useDestinationPaddocks();
  const reception = useDteReception(
    order,
    dte,
    () => {
      void paddocks.placeOn(reception.arrivalDate ?? reception.receivedAt);
      onClose();
    },
    { withCaravansAlways: true, allTagged: trip != null, sender: trip?.sender }
  );
  const troop = useMemo(() => troopContextOf(order), [order]);
  const weights = useCategoryWeights(troop);
  const [confirmingClose, setConfirmingClose] = useState(false);
  const { ensureRows } = reception.rows;
  const { identifying } = reception;

  // Another DTE is another weighing.
  useEffect(() => {
    weights.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dte?.id]);

  // A row per head expected from the start, like the blank lines of the ING-03.
  useEffect(() => {
    if (dte) ensureRows(reception.caravansExpected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dte?.id, reception.caravansExpected]);

  const requestClose = () => {
    if (reception.isPending) return;
    if (reception.isDirty) setConfirmingClose(true);
    else onClose();
  };

  const action = trip ? 'Registrar viaje' : identifying ? 'Cargar caravanas' : 'Registrar recepción';
  const title = trip
    ? `Registrar viaje · ${order.code}`
    : `${identifying ? 'Cargar caravanas' : 'Recibir y registrar caravanas'} · ${dte ? dteLabel(dte) : ''}`;
  // The sexes being loaded against the ones the purchase declared (when it did).
  const sexCheck = sexCheckOf(order, reception.rows.counts.male, reception.rows.counts.female);
  const [mismatch, setMismatch] = useState<PurchaseMismatch | null>(null);
  const [excessWarning, setExcessWarning] = useState<{ declared: number; caravans: number } | null>(null);

  /** After the caravans count: more of a sex, a category or a breed than bought is a typo, or what really came. */
  const checkPurchaseThenSubmit = () => {
    const found = purchaseMismatchOf(
      sexCheck,
      lineExcessesOf(
        { categories: order.categories, breeds: order.breeds, receivedByCategory: order.received_by_category, receivedByBreed: order.received_by_breed },
        reception.rows.rows,
        troop
      )
    );

    if (found) setMismatch(found);
    else reception.submit(weights.averageOf);
  };

  /** Asked on click, never live: more caravans than the DTE declares, then what the purchase bought. */
  const register = () => {
    if (reception.byCaravans && reception.excess > 0) setExcessWarning({ declared: reception.caravansExpected, caravans: reception.caravans });
    else checkPurchaseThenSubmit();
  };

  return (
    <>
    <Dialog fullScreen open={dte != null} onClose={requestClose} TransitionComponent={SlideUp} PaperProps={{ sx: { borderRadius: 0, bgcolor: 'background.default' } }}>
      <FullScreenEntryBar
        title={title}
        subtitle={
          trip
            ? 'Otro camión de esta compra: su DTE y la caravana de cada animal que bajó.'
            : identifying
              ? 'Cargá la caravana de cada animal que llegó sin ella.'
              : 'Confirmá las cabezas que llegaron y cargá la caravana de cada animal.'
        }
        primaryLabel={reception.isPending ? 'Registrando…' : `${action} · ${reception.caravans} caravana(s)`}
        primaryIcon="heroicons-outline:check"
        busy={reception.isPending}
        onClose={requestClose}
        onPrimary={register}
      />

      {dte && (
        <OrderTroopStrip
          order={order}
          destinationLabel={
            reception.destination.changed || (reception.decidesDestination && reception.destination.choice === 'BY_ANIMAL')
              ? `${reception.destination.summary} · al registrar`
              : undefined
          }
        />
      )}

      {dte && (
        <Stack spacing={2.5} sx={{ flex: 1, minHeight: 0, overflow: 'auto', p: { xs: 2, md: 3 } }}>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '390px minmax(0, 1fr)' }, gap: 2.5, alignItems: 'start' }}>
            <FullReceptionSidebar
              order={order}
              dte={dte}
              reception={reception}
              dteForm={trip?.dteForm}
              weighing={<EntryWeightsCard weights={weights} rows={reception.rows.rows} troop={troop} flat />}
              paddocks={
                <DestinationPaddockField
                  destinationBatchIds={receptionDestinationBatchIds(reception.destination)}
                  value={paddocks.choices}
                  onChange={paddocks.setChoices}
                />
              }
            />

            <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px', minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 1.5 }}>
                <Typography sx={{ ...sectionTitleSx, pt: 0.5 }}>Caravanas de los animales que llegaron</Typography>
                <Box sx={{ maxWidth: 560 }}>
                  <TriAttachment orderId={order.id} onCaravans={reception.rows.appendTags} onTriNumber={reception.setTriNumber} />
                </Box>
              </Box>
              <ReceptionRowsSection
                draft={reception.rows}
                troop={troop}
                expected={reception.caravansExpected}
                expectedLabel={reception.caravansExpectedLabel}
                excessIsError={!reception.byCaravans}
                averageOf={weights.averageOf}
                lot={reception.destination}
                sexCheck={sexCheck}
              />
            </Paper>
          </Box>
        </Stack>
      )}

      <ExcessHeadsDialog
        excess={excessWarning}
        onReview={() => setExcessWarning(null)}
        onRegister={() => {
          setExcessWarning(null);
          checkPurchaseThenSubmit();
        }}
      />

      <PurchaseMismatchDialog
        mismatch={mismatch}
        onReview={() => setMismatch(null)}
        onRegister={() => {
          setMismatch(null);
          reception.submit(weights.averageOf);
        }}
      />

      <DiscardChangesDialog
        open={confirmingClose}
        detail={identifying ? 'Se pierden las caravanas cargadas.' : 'Se pierden las cabezas y las caravanas cargadas.'}
        onKeep={() => setConfirmingClose(false)}
        onDiscard={() => {
          setConfirmingClose(false);
          onClose();
        }}
      />
    </Dialog>
    <PendingDestinationPaddockDialog pending={paddocks.pending} onClose={paddocks.donePending} />
    </>
  );
};

export default ReceiveWithCaravansDialog;

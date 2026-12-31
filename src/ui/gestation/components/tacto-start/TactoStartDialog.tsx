import React, { forwardRef, useMemo, useState } from 'react';
import { Alert, Box, CircularProgress, Dialog, Paper, Slide, Stack, Typography } from '@mui/material';
import type { TransitionProps } from '@mui/material/transitions';
import { servedBatchIds, useServiceOrders } from '@/features/gestation/hooks/useServiceOrders';
import { useConceptionNotices } from '@/features/gestation/hooks/useConceptionNotices';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import { lastTactoDate } from '@/core/service-orders/domain/rules/closingDay';
import { useDiagnosisEntryState } from '../diagnosis-entry/useDiagnosisEntryState';
import { useDiagnosisRoundContext } from '../diagnosis-entry/useDiagnosisRoundContext';
import CorrectionReasonDialog from '../tacto-correction/CorrectionReasonDialog';
import CloseServiceOrderDiagnosisDialog from '../dialogs/close-diagnosis/CloseServiceOrderDiagnosisDialog';
import { todayIso } from '../../utils/reproductiveVerdict';
import { hasServiceEnded } from '../../utils/serviceOrderStatus';
import FullScreenEntryBar from '@/components/FullScreenEntryBar';
import OtherOrderNotice from '../diagnosis-summary/OtherOrderNotice';
import TactoOrderContextCard from './TactoOrderContextCard';
import TactoRoundCard from './TactoRoundCard';
import TactoEntrySheet from './TactoEntrySheet';
import { type TactoMode, diagnosableFemales } from './tactoStart';
import { useTactoSubmit } from './useTactoSubmit';

/** The slide-up of the Material UI full-screen dialog. */
const SlideUp = forwardRef(function SlideUp(props: TransitionProps & { children: React.ReactElement }, ref: React.Ref<unknown>) {
  return <Slide direction="up" ref={ref} {...props} />;
});

interface TactoStartDialogProps {
  orderId: number;
  mode: TactoMode;
  returnTo: string;
  onClose: () => void;
}

/**
 * "Cargar tacto" (`/gestation/service-orders/:orderId/bulk-tacto`), one screen: the round day and
 * the result of each female that came down to the chute. In close mode ("Cerrar orden" with
 * females pending) every pending female needs a result and the rows go on to the closing.
 */
export default function TactoStartDialog({ orderId, mode, returnTo, onClose }: TactoStartDialogProps) {
  const { data: orders = [], isLoading: isLoadingOrders, isError: isOrdersError } = useServiceOrders();
  const order = orders.find((o) => o.id === orderId) ?? null;
  const ctx = useDiagnosisRoundContext(order);
  const entry = useDiagnosisEntryState();
  const females = useMemo(() => diagnosableFemales(ctx.diagnosis?.females ?? []), [ctx.diagnosis]);
  // An empty leaves to a batch that takes these females: never the Torada or a steer batch.
  const emptyDestinations = useMemo(() => ctx.destinationsFor(females.map((f) => f.female_caravan_id)), [ctx.destinationsFor, females]);
  const [roundDate, setRoundDate] = useState(todayIso);
  const conceptionNotices = useConceptionNotices(orderId, roundDate, entry.values);
  const submit = useTactoSubmit({ order, mode, roundDate, returnTo, females, entry });

  const isLoading = isLoadingOrders || ctx.isLoading;
  const isClosing = mode === 'close';
  const { pregnant, empty, notDiagnosed } = submit.counts;
  const breakdown = [pregnant && `${pregnant} preñada(s)`, empty && `${empty} vacía(s)`, notDiagnosed && `${notDiagnosed} sin diagnóstico`]
    .filter(Boolean)
    .join(', ');

  return (
    <Dialog fullScreen open onClose={onClose} TransitionComponent={SlideUp} PaperProps={{ sx: { borderRadius: 0, bgcolor: 'background.default' } }}>
      <FullScreenEntryBar
        title={`${isClosing ? 'Cerrar orden' : 'Cargar tacto'}${order ? ` · ${order.code}` : ''}`}
        subtitle={
          isClosing
            ? 'Cada vientre pendiente necesita su resultado; el que no se tactó se declara "Sin diagnóstico". Se guarda todo junto al cerrar.'
            : 'El resultado de cada vientre que pasó por la manga. Los que quedan "Sin tactar" no se guardan.'
        }
        primaryLabel={isClosing ? 'Continuar al cierre' : `Registrar ${submit.statedCount} diagnóstico(s)`}
        primaryIcon={isClosing ? 'heroicons-outline:lock-closed' : 'heroicons-outline:check'}
        busy={submit.isSaving}
        onClose={onClose}
        onPrimary={submit.submit}
      />

      {isLoading || !order || !ctx.diagnosis ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          {isLoading ? (
            <CircularProgress size={28} />
          ) : isOrdersError || ctx.isError ? (
            <Typography color="error">Error al cargar el diagnóstico de la orden de servicio.</Typography>
          ) : !order ? (
            <Typography color="error">Orden de servicio no encontrada.</Typography>
          ) : (
            <Typography color="error">No se pudo cargar el diagnóstico de la orden de servicio.</Typography>
          )}
        </Box>
      ) : (
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
            p: { xs: 2, md: 3 },
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '340px minmax(0, 1fr)' },
            gap: 2.5,
            alignItems: 'start',
          }}
        >
          <Stack spacing={2.5}>
            <TactoOrderContextCard order={order} diagnosis={ctx.diagnosis} />
            <TactoRoundCard
              orderId={orderId}
              mode={mode}
              rounds={ctx.diagnosis.rounds}
              roundDate={roundDate}
              onRoundDate={setRoundDate}
              minDate={isClosing ? lastTactoDate(females, entry.values) : null}
            />
            {isClosing ? (
              <Alert severity={submit.missingToClose > 0 ? 'warning' : 'success'} sx={{ borderRadius: '6px' }}>
                {submit.missingToClose > 0
                  ? `Para cerrar faltan ${submit.missingToClose} de ${submit.pendingCount} pendiente(s) sin resultado.`
                  : `Todos los pendientes tienen resultado${breakdown ? `: ${breakdown}` : ''}. Podés seguir al cierre.`}
              </Alert>
            ) : (
              <Alert severity={submit.statedCount > 0 ? 'success' : 'info'} sx={{ borderRadius: '6px' }}>
                {submit.statedCount > 0 ? `${submit.statedCount} con resultado: ${breakdown}.` : 'Marcá el resultado de cada vientre que pasó por la manga.'}
              </Alert>
            )}
          </Stack>

          <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px', position: { lg: 'sticky' }, top: 0 }}>
            <Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>3. Vientres</Typography>
            <Box sx={{ mb: 1.5, '&:empty': { display: 'none' } }}>
              <OtherOrderNotice females={females} />
            </Box>
            <TactoEntrySheet
              females={females}
              entry={entry}
              serviceBatchIds={servedBatchIds(order)}
              byBatch={ctx.diagnosis?.by_batch}
              roundDate={roundDate}
              conceptionNotices={conceptionNotices}
              orderBulls={ctx.diagnosis.order_bulls}
              emptyDestinations={emptyDestinations}
              allowNotDiagnosed={isClosing || hasServiceEnded(order.status)}
              maxHeight={{ xs: 520, lg: 'calc(var(--page-height, 100vh) - 300px)' }}
            />
          </Paper>
        </Box>
      )}

      {submit.corrections.length > 0 && (
        <CorrectionReasonDialog
          corrections={submit.corrections}
          roundDate={roundDate}
          onCancel={submit.cancelCorrections}
          onConfirm={submit.explainCorrections}
        />
      )}

      {submit.closingEntries && order && (
        <CloseServiceOrderDiagnosisDialog
          open
          order={order}
          entries={submit.closingEntries}
          closingDate={roundDate}
          onClose={submit.cancelClosing}
          onClosed={onClose}
          onPendingRejected={submit.onPendingRejected}
        />
      )}
    </Dialog>
  );
}

import React from 'react';
import { Alert, Box, Divider, Stack } from '@mui/material';
import type { EntryOrder, EntryOrderDte, EntryOrderIncident } from '@/features/entry-orders/types';
import EntryTroopSummaryCard from '../EntryTroopSummaryCard';
import { headsOf, isTroopComplete } from '../entryOrderFormat';
import { troopItemsOf } from '../troopItems';
import EntryOrderDeviationList from './EntryOrderDeviationList';
import EntryOrderDteList from './EntryOrderDteList';
import EntryOrderIncidentList from './EntryOrderIncidentList';
import EntryOrderReceiptSheetList from './EntryOrderReceiptSheetList';
import EntryOrderResponsibilityCard from './EntryOrderResponsibilityCard';

export interface EntryOrderOverviewTabProps {
  order: EntryOrder;
  onReceive: (dte: EntryOrderDte) => void;
  onReceiveWithCaravans: (dte: EntryOrderDte) => void;
  onCorrect: (dte: EntryOrderDte) => void;
  onPrintSheet: (dte: EntryOrderDte) => void;
  onAttachDocument: (dte: EntryOrderDte) => void;
  onResolveIncident: (incident: EntryOrderIncident) => void;
}

/**
 * Primary tab of the entry order detail drawer: status banners, declared troop summary, DTEs with
 * their receptions, ING-03 receipt sheets, provider incidents and deviations from the plan.
 */
export const EntryOrderOverviewTab: React.FC<EntryOrderOverviewTabProps> = ({
  order,
  onReceive,
  onReceiveWithCaravans,
  onCorrect,
  onPrintSheet,
  onAttachDocument,
  onResolveIncident
}) => (
  <Box role="tabpanel" aria-label="Detalle" sx={{ p: 2.5 }}>
    <Stack spacing={2.5}>
      {order.is_editable && !isTroopComplete(order) && (
        <Alert severity="info" sx={{ borderRadius: '6px' }}>
          Borrador incompleto: para confirmar la compra faltan datos de la tropa. "Confirmar compra" abre el formulario para completarlos.
        </Alert>
      )}
      {order.status === 'AWAITING_DTE' && order.dtes.length === 0 && (
        <Alert severity="info" sx={{ borderRadius: '6px' }}>
          {order.batch
            ? `La compra está confirmada y el lote de tránsito ${order.batch_name} existe, vacío.`
            : order.destinations.length > 0
              ? 'La compra está confirmada: sus animales entran directo a sus lotes de destino cuando se reciben.'
              : 'La compra está confirmada: a qué lote van sus animales se decide al recibir cada DTE.'}{' '}
          Cargá el DTE, que declara cuántas cabezas vienen: es obligatorio para recibirlas. Si no lo tenés a mano, buscalo en SIGSA o pedíselo al
          vendedor.
        </Alert>
      )}
      {order.without_dte && (
        <Alert severity="warning" sx={{ borderRadius: '6px' }}>
          {headsOf(order.without_dte_head_count)} sin DTE. El DTE es obligatorio: cargalo con «Cargar DTE» para poder recibirlas o cargar sus
          caravanas.
        </Alert>
      )}
      {/* Head without their paper are told above: they cannot be received yet. */}
      {order.in_transit_count > 0 && !order.without_dte && (
        <Alert severity="warning" sx={{ borderRadius: '6px' }}>
          Hay {headsOf(order.in_transit_count)} en tránsito: todavía no son stock. Recibilas abajo cuando llegue la hacienda, anotando la caravana de
          cada animal.
        </Alert>
      )}
      {order.closing_reason && (
        <Alert severity={order.status === 'CANCELLED' ? 'warning' : 'info'} sx={{ borderRadius: '6px' }}>
          {order.closing_reason}
        </Alert>
      )}
      <EntryOrderResponsibilityCard order={order} />
      <EntryTroopSummaryCard title="Tropa comprada" subtitle={order.observations ?? undefined} items={troopItemsOf(order)} />
      <Divider />
      <EntryOrderDteList
        order={order}
        onReceive={onReceive}
        onReceiveWithCaravans={onReceiveWithCaravans}
        onCorrect={onCorrect}
        onPrintSheet={onPrintSheet}
        onAttachDocument={onAttachDocument}
      />
      <EntryOrderReceiptSheetList order={order} />
      <EntryOrderIncidentList incidents={order.incidents} onResolve={onResolveIncident} />
      <EntryOrderDeviationList orderId={order.id} deviations={order.deviations ?? []} />
    </Stack>
  </Box>
);

export default EntryOrderOverviewTab;

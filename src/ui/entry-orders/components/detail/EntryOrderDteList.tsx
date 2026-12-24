import React from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { ARRIVAL_FINDINGS, type EntryOrder, type EntryOrderDte } from '@/features/entry-orders/types';
import { dteLabel, formatDate } from '../entryOrderFormat';
import DteAnimalsTable from './DteAnimalsTable';
import { useCan } from '@/features/access/useCan';
import { Permission } from '@/core/access/permissions';

interface EntryOrderDteListProps {
  order: EntryOrder;
  onReceive: (dte: EntryOrderDte) => void;
  /**
   * The full-screen reception with caravans: receives the DTE and identifies its animals at once,
   * or identifies the head already received without caravan ("Cargar caravanas").
   */
  onReceiveWithCaravans: (dte: EntryOrderDte) => void;
  /** "Corregir cabezas": the head of the DTE were loaded wrong. */
  onCorrect: (dte: EntryOrderDte) => void;
  /** The ING-03 receipt sheet of the DTE, to receive it at the chute on paper. */
  onPrintSheet: (dte: EntryOrderDte) => void;
  /** "Cargar DTE" on head that moved without it. */
  onAttachDocument: (dte: EntryOrderDte) => void;
}

const buttonSx = { textTransform: 'none', fontWeight: 600, borderRadius: '6px', py: 0.25 } as const;

/** "lesión al arribo: ojo 2, aplomo 1", or null when no caravan came with one. */
const findingsOf = (dte: EntryOrderDte): string | null => {
  const marked = ARRIVAL_FINDINGS.filter((f) => (dte.arrival_findings_count?.[f.code] ?? 0) > 0).map(
    (f) => `${f.short.toLowerCase()} ${dte.arrival_findings_count?.[f.code]}`
  );

  return marked.length > 0 ? `lesión al arribo: ${marked.join(', ')}` : null;
};

/** "50 cabezas · recibidas 48 · en tránsito 0 · no llegan 2 · lesión al arribo: ojo 1". */
const progressOf = (dte: EntryOrderDte): string =>
  [
    `${dte.head_count} ${dte.head_count === 1 ? 'cabeza' : 'cabezas'}`,
    `recibidas ${dte.received_count}`,
    dte.uncaravaned_count > 0 ? `${dte.uncaravaned_count} sin caravana` : null,
    dte.written_off_head_count > 0 ? `${dte.written_off_head_count} dadas de baja` : null,
    `en tránsito ${dte.pending_count}`,
    dte.missing_head_count > 0 ? `no llegan ${dte.missing_head_count}` : null,
    dte.excess_count > 0 ? `${dte.excess_count} de más` : null,
    findingsOf(dte)
  ]
    .filter(Boolean)
    .join(' · ');

/**
 * Each DTE loaded against the order: the head it declares, how many arrived, are on their way or
 * will not arrive, and the caravans received on it. "Recibir" stays while the DTE has head in
 * transit; "Cargar caravanas" while head were received without caravan; the ING-03 while either;
 * "Corregir cabezas" while the order is open. Head loaded without the paper (before the DT-e became
 * required) show as "Sin DTE" with "Cargar DTE" in any status: nothing is received, identified nor
 * printed on them until it is attached.
 */
export const EntryOrderDteList: React.FC<EntryOrderDteListProps> = ({ order, onReceive, onReceiveWithCaravans, onCorrect, onPrintSheet, onAttachDocument }) => {
  // Every action on a DTE is the field's: receive, correct, print the sheet, attach the paper.
  const canExecute = useCan()(Permission.HERD_ORDERS_EXECUTE);
  const stop = (action: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation();
    action();
  };

  return (
    <Box>
      <Typography variant="overline" sx={{ fontWeight: 600, color: 'text.secondary' }}>
        {order.without_dte ? 'DTE e ingresos sin DTE' : 'DTE cargados'}
      </Typography>
      {order.dtes.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {order.status === 'DRAFT'
            ? 'Los DTE se cargan una vez confirmada la compra.'
            : order.accepts_dte
              ? 'Todavía no se cargó ningún DTE. Es obligatorio: declara cuántas cabezas vienen y sin él no se recibe la hacienda. Las caravanas se anotan cuando llegan.'
              : 'Se anuló antes de cargar un DTE.'}
        </Typography>
      ) : (
        <Stack spacing={1} sx={{ mt: 0.5 }}>
          {order.dtes.map((dte) => (
            <Accordion key={dte.id} disableGutters elevation={0} sx={{ border: 1, borderColor: 'divider', borderRadius: '6px', '&:before': { display: 'none' } }}>
              <AccordionSummary expandIcon={<FuseSvgIcon size={18}>heroicons-outline:chevron-down</FuseSvgIcon>}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%', pr: 1, flexWrap: 'wrap' }}>
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: dte.dte_number ? 'text.primary' : 'warning.dark' }}>{dteLabel(dte)}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {progressOf(dte)}
                      {dte.dte_date ? ` · emitido ${formatDate(dte.dte_date)}` : ''}
                      {dte.loaded_by?.name ? ` · cargó ${dte.loaded_by.name}` : ''}
                    </Typography>
                  </Box>
                  {canExecute && !dte.dte_number && order.status !== 'CANCELLED' && (
                    <Button
                      size="small"
                      // While head wait on it, it is the next step: nothing is received without it.
                      variant={dte.pending_count > 0 || dte.uncaravaned_count > 0 ? 'contained' : 'outlined'}
                      disableElevation
                      color="warning"
                      component="span"
                      onClick={stop(() => onAttachDocument(dte))}
                      startIcon={<FuseSvgIcon size={15}>heroicons-outline:document-arrow-down</FuseSvgIcon>}
                      sx={buttonSx}
                    >
                      Cargar DTE
                    </Button>
                  )}
                  {canExecute && order.can_correct_dtes && (
                    <Button size="small" variant="text" component="span" color="inherit" onClick={stop(() => onCorrect(dte))} sx={buttonSx}>
                      Corregir cabezas
                    </Button>
                  )}
                  {canExecute && dte.dte_number && ((dte.pending_count > 0 && order.accepts_reception) || dte.uncaravaned_count > 0) && (
                    <Button
                      size="small"
                      variant="text"
                      component="span"
                      onClick={stop(() => onPrintSheet(dte))}
                      startIcon={<FuseSvgIcon size={15}>heroicons-outline:printer</FuseSvgIcon>}
                      sx={buttonSx}
                    >
                      Hoja ING-03
                    </Button>
                  )}
                  {canExecute && dte.dte_number && dte.pending_count > 0 && order.accepts_reception && (
                    <Button
                      size="small"
                      variant="contained"
                      disableElevation
                      component="span"
                      onClick={stop(() => onReceiveWithCaravans(dte))}
                      startIcon={<FuseSvgIcon size={15}>heroicons-outline:tag</FuseSvgIcon>}
                      sx={buttonSx}
                    >
                      Recibir y registrar caravanas
                    </Button>
                  )}
                  {canExecute && dte.dte_number && dte.pending_count > 0 && order.accepts_reception && (
                    <Button
                      size="small"
                      variant="outlined"
                      component="span"
                      onClick={stop(() => onReceive(dte))}
                      startIcon={<FuseSvgIcon size={15}>heroicons-outline:truck</FuseSvgIcon>}
                      sx={buttonSx}
                    >
                      Recibir ({dte.pending_count})
                    </Button>
                  )}
                  {canExecute && dte.dte_number && dte.pending_count === 0 && dte.uncaravaned_count > 0 && (
                    <Button
                      size="small"
                      variant="outlined"
                      component="span"
                      onClick={stop(() => onReceiveWithCaravans(dte))}
                      startIcon={<FuseSvgIcon size={15}>heroicons-outline:tag</FuseSvgIcon>}
                      sx={buttonSx}
                    >
                      Cargar caravanas ({dte.uncaravaned_count})
                    </Button>
                  )}
                </Box>
              </AccordionSummary>
              <AccordionDetails sx={{ pt: 0 }}>
                {dte.observations && (
                  <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', mb: 1 }}>
                    {dte.observations}
                  </Typography>
                )}
                {dte.pending_by_batch.length > 0 && (
                  <Typography
                    variant="body2"
                    sx={{ mb: 1, color: 'warning.dark' }}
                  >
                    {dte.heads_received_at
                      ? `Llegaron el ${formatDate(dte.heads_received_at)} · `
                      : ''}
                    por identificar:{' '}
                    {dte.pending_by_batch
                      .map((p) => `${p.batch.name ?? `Lote #${p.batch.id}`} ${p.head_count}`)
                      .join(' · ')}
                  </Typography>
                )}
                {(dte.animals ?? []).length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    {dte.uncaravaned_count > 0
                      ? `Se recibieron ${dte.uncaravaned_count} cabezas sin caravana: cargalas a mano o con la hoja ING-03.`
                      : `Todavía no llegó ningún animal de este ${dte.dte_number ? 'DTE' : 'ingreso'}.`}
                  </Typography>
                ) : (
                  <DteAnimalsTable
                    order={order}
                    dte={dte}
                  />
                )}
              </AccordionDetails>
            </Accordion>
          ))}
        </Stack>
      )}
    </Box>
  );
};

export default EntryOrderDteList;

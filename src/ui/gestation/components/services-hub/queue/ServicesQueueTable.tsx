import { useState, type ComponentProps } from 'react';
import { Box, ButtonBase, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import StatusTag from '@/components/status-tag/StatusTag';
import { PHASE_TONES } from '../../../utils/serviceOrderPhase';
import type { QueueSection } from '../../../utils/servicesQueue';
import { pinnedColumnSx } from './pinnedColumnSx';
import ServicesQueueRow from './ServicesQueueRow';
import type { QueueOrderHandlers } from './ServicesNextStepActions';

interface ServicesQueueTableProps extends QueueOrderHandlers {
  sections: QueueSection[];
  caravans: ComponentProps<typeof ServicesQueueRow>['caravans'];
  batchNameOf: (order: ServiceOrder) => string;
  isApproving: boolean;
}

const COLUMNS = [
  { label: 'Orden · lote', minWidth: 160 },
  { label: 'Servicio', minWidth: 150 },
  { label: 'Avance', minWidth: 190 },
  { label: 'Plazo', minWidth: 180 },
  { label: 'Próximo paso', minWidth: 200 },
];

/** A phase of the queue: a group row that folds its orders. */
function QueueGroup({ section, caravans, batchNameOf, isApproving, ...handlers }: Omit<ServicesQueueTableProps, 'sections'> & { section: QueueSection }) {
  const { cellSx, headerBg } = useGridCellStyles();
  const [expanded, setExpanded] = useState(true);

  return (
    <TableBody>
      <TableRow>
        <TableCell
          colSpan={COLUMNS.length}
          sx={{ ...cellSx, p: 0, bgcolor: headerBg }}
        >
          <ButtonBase
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            sx={{ width: '100%', height: 42, px: 2, display: 'flex', justifyContent: 'flex-start', gap: 1.25 }}
          >
            <FuseSvgIcon size={16} sx={{ color: 'text.secondary', transition: 'transform 0.15s ease', transform: expanded ? 'rotate(90deg)' : 'none' }}>
              heroicons-outline:chevron-right
            </FuseSvgIcon>
            <StatusTag tone={PHASE_TONES[section.phase]}>
              {section.title} · {section.orders.length}
            </StatusTag>
            <Typography noWrap sx={{ fontSize: 'support', color: 'text.secondary', textAlign: 'left' }}>
              {section.subtitle}
            </Typography>
          </ButtonBase>
        </TableCell>
      </TableRow>
      {expanded &&
        section.orders.map((order, index) => (
          <ServicesQueueRow
            key={order.id}
            order={order}
            batchName={batchNameOf(order)}
            caravans={caravans}
            zebra={index % 2 === 1}
            isApproving={isApproving}
            {...handlers}
          />
        ))}
    </TableBody>
  );
}

/** The work queue as one table grouped by phase, closest to closing first. */
export default function ServicesQueueTable({ sections, ...rest }: ServicesQueueTableProps) {
  const { cellSx, headerBg } = useGridCellStyles();
  const headSx = { ...cellSx, bgcolor: headerBg, fontWeight: 500, px: 1.5, py: 1.25, fontSize: 'support', whiteSpace: 'nowrap', color: 'text.secondary' } as const;

  return (
    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', borderRadius: '4px', overflow: 'hidden' }}>
      <TableContainer sx={{ maxHeight: 'calc(var(--page-height, 100vh) - 300px)' }}>
        <Table stickyHeader size="small" sx={{ borderCollapse: 'separate', borderSpacing: 0, minWidth: 900 }}>
          <TableHead>
            <TableRow>
              {COLUMNS.map((column, index) => (
                <TableCell key={column.label} sx={{ ...headSx, minWidth: column.minWidth, ...(index === COLUMNS.length - 1 && pinnedColumnSx(3)) }}>
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          {sections.map((section) => (
            <QueueGroup key={section.phase} section={section} {...rest} />
          ))}
        </Table>
      </TableContainer>
      <Box sx={{ px: 2, py: 1.25, borderTop: 1, borderColor: 'divider', bgcolor: headerBg }}>
        <Typography variant="caption" color="text.secondary">
          Clic en la fila: detalle de la orden. El botón hace el próximo paso sin pasar por el detalle; el resto de las acciones está en ⋮.
        </Typography>
      </Box>
    </Paper>
  );
}

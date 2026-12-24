import type { ComponentProps } from 'react';
import { Box, LinearProgress, Link, TableCell, TableRow, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { getTrayDeadline } from '../../../utils/diagnosisTray';
import { orderHeadline } from '../../../utils/serviceOrderPhase';
import { isNotStarted, queueDeadline, queueProgress, serviceMethodLabel } from '../../../utils/servicesQueue';
import { pinnedColumnSx } from './pinnedColumnSx';
import ServicesNextStepActions, { type QueueOrderHandlers } from './ServicesNextStepActions';

interface ServicesQueueRowProps extends QueueOrderHandlers {
  order: ServiceOrder;
  batchName: string;
  caravans: ComponentProps<typeof ServicesNextStepActions>['caravans'];
  zebra: boolean;
  isApproving: boolean;
}

const captionSx = { fontSize: 'min', color: 'text.secondary' } as const;

/** One order of the queue: who, how it is served, how far it went, its window and its next step. */
export default function ServicesQueueRow({ order, batchName, caravans, zebra, isApproving, ...handlers }: ServicesQueueRowProps) {
  const { cellSx, zebraBg } = useGridCellStyles();
  const progress = queueProgress(order);
  const plazo = queueDeadline(order);
  const notStarted = isNotStarted(order);
  const deadline = getTrayDeadline(order);
  const urgent = !notStarted && (deadline === 'OVERDUE' || deadline === 'CLOSING_SOON');
  const urgentTone = deadline === 'OVERDUE' ? 'danger' : 'attention';
  const cell = { ...cellSx, px: 1.5, py: 1.25 };

  return (
    <TableRow
      hover
      onClick={() => handlers.onView(order)}
      sx={{ height: 68, cursor: 'pointer', bgcolor: zebra ? zebraBg : 'transparent' }}
    >
      <TableCell sx={{ ...cell, maxWidth: 170, '@media (min-width:1400px)': { maxWidth: 210 } }}>
        <Link
          component="button"
          type="button"
          underline="hover"
          onClick={(event) => {
            event.stopPropagation();
            handlers.onView(order);
          }}
          sx={{ display: 'block', fontSize: 'support', fontWeight: 500, color: 'primary.main', fontVariantNumeric: 'tabular-nums' }}
        >
          {order.code}
        </Link>
        <Typography noWrap title={batchName} sx={{ fontSize: 'data', fontWeight: 600 }}>
          {batchName}
        </Typography>
      </TableCell>

      <TableCell sx={cell}>
        <Typography sx={{ fontSize: 'data', fontWeight: 500, '@media (min-width:1400px)': { whiteSpace: 'nowrap' } }}>{orderHeadline(order)}</Typography>
        <Typography sx={captionSx}>{serviceMethodLabel(order)}</Typography>
      </TableCell>

      <TableCell sx={{ ...cell, minWidth: 190 }}>
        <Typography sx={{ fontSize: 'data', fontWeight: 500 }}>{progress.title}</Typography>
        <LinearProgress
          variant="determinate"
          value={progress.percent ?? 0}
          aria-label={progress.title}
          sx={{
            height: 5,
            borderRadius: 3,
            my: 0.75,
            maxWidth: 240,
            bgcolor: 'divider',
            '& .MuiLinearProgress-bar': { borderRadius: 3, bgcolor: `tone.${progress.tone}.main` },
          }}
        />
        <Typography sx={captionSx}>{progress.caption}</Typography>
      </TableCell>

      <TableCell sx={cell}>
        {notStarted ? (
          <Typography sx={{ fontSize: 'data', fontWeight: 500 }}>{plazo.title}</Typography>
        ) : (
          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.625,
              fontSize: 'data',
              whiteSpace: 'nowrap',
              fontWeight: urgent ? 600 : 500,
              color: urgent ? `tone.${urgentTone}.main` : 'text.primary',
              ...(urgent && { bgcolor: `tone.${urgentTone}.soft`, px: 1, py: 0.25, borderRadius: '6px' }),
            }}
          >
            <FuseSvgIcon size={14}>heroicons-outline:clock</FuseSvgIcon>
            {plazo.title}
          </Box>
        )}
        <Typography sx={{ ...captionSx, mt: 0.25 }}>
          {plazo.caption}
        </Typography>
      </TableCell>

      <TableCell
        sx={{
          ...cell,
          ...pinnedColumnSx(1, zebra ? zebraBg : 'transparent'),
        }}
      >
        <ServicesNextStepActions order={order} batchName={batchName} caravans={caravans} isApproving={isApproving} {...handlers} />
      </TableCell>
    </TableRow>
  );
}

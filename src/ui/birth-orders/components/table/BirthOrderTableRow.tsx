import { Box, IconButton, Link, TableCell, TableRow } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useListingCellStyles } from '@/components/data-table/useListingCellStyles';
import { StatusDot } from '@/components/status-tag/StatusTag';
import { TRANSFER_ORDER_STATUS_LABELS } from '@/features/transfer-orders/types';
import type { BirthOrderWithRoll } from '@/features/birth-orders/types';
import { TRANSFER_ORDER_STATUS_TONE } from '@/ui/transfer-orders/components/transferOrderStatusTone';
import { outcomesOf, periodOf, sourcesOf } from '../birthOrderFormat';
import BirthOrderRowActions, { type BirthOrderRowHandlers } from './BirthOrderRowActions';
import { lossesOf, shortPeriod } from './birthOrdersTableModel';

interface BirthOrderTableRowProps extends BirthOrderRowHandlers {
	order: BirthOrderWithRoll;
	index: number;
	expanded: boolean;
	onToggle: () => void;
}

/** One birth order in one line, one fact per cell: the row opens its females, the code its detail. */
export default function BirthOrderTableRow({ order, index, expanded, onToggle, ...handlers }: BirthOrderTableRowProps) {
	const { cell, figure, indexSx, zebraBg, groupBg } = useListingCellStyles();
	const batches = order.source_batches;
	const overdue = order.overdue_head_count;

	return (
		<TableRow
			hover
			onClick={onToggle}
			sx={{ cursor: 'pointer', bgcolor: expanded ? groupBg : index % 2 === 1 ? zebraBg : undefined }}
		>
			<TableCell sx={indexSx}>
				<IconButton
					size="small"
					aria-expanded={expanded}
					aria-label={`${expanded ? 'Contraer' : 'Ver los vientres de'} ${order.code}`}
					onClick={(event) => {
						event.stopPropagation();
						onToggle();
					}}
				>
					<FuseSvgIcon
						size={16}
						sx={{ transition: 'transform 0.15s ease', transform: expanded ? 'rotate(90deg)' : 'none' }}
					>
						heroicons-outline:chevron-right
					</FuseSvgIcon>
				</IconButton>
			</TableCell>
			<TableCell sx={cell}>
				<Link
					component="button"
					type="button"
					underline="hover"
					onClick={(event) => {
						event.stopPropagation();
						handlers.onOpen(order);
					}}
					sx={{ fontSize: 'inherit', fontWeight: 600, fontVariantNumeric: 'tabular-nums', verticalAlign: 'baseline' }}
				>
					{order.code}
				</Link>
			</TableCell>
			<TableCell
				title={sourcesOf(order)}
				sx={{ ...cell, fontWeight: 500 }}
			>
				{/* A long name gives way, never the count of the other batches. */}
				<Box
					component="span"
					sx={{ display: 'flex', gap: 0.5 }}
				>
					<Box
						component="span"
						sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}
					>
						{batches.length > 0 ? (batches[0].name ?? `Lote ${batches[0].id}`) : 'Sin lote'}
					</Box>
					{batches.length > 1 && (
						<Box
							component="span"
							sx={{ flexShrink: 0 }}
						>
							{`y ${batches.length - 1} más`}
						</Box>
					)}
				</Box>
			</TableCell>
			<TableCell sx={cell}>
				<Box
					component="span"
					sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}
				>
					<StatusDot tone={TRANSFER_ORDER_STATUS_TONE[order.status]} />
					{TRANSFER_ORDER_STATUS_LABELS[order.status]}
				</Box>
			</TableCell>
			<TableCell
				title={periodOf(order)}
				sx={figure}
			>
				{shortPeriod(order)}
			</TableCell>
			<TableCell
				align="right"
				sx={{ ...figure, fontWeight: 600 }}
			>
				{order.head_count}
			</TableCell>
			<TableCell
				align="right"
				sx={figure}
			>
				{order.pending_head_count}
			</TableCell>
			<TableCell
				align="right"
				title={overdue > 0 ? 'Pasaron su fecha sin parir: la orden sigue abierta hasta que paran o se registre la pérdida.' : undefined}
				sx={figure}
			>
				{overdue > 0 ? (
					<Box
						component="span"
						sx={{ px: 1, py: 0.375, borderRadius: '6px', fontWeight: 600, color: 'tone.danger.main', bgcolor: 'tone.danger.soft' }}
					>
						{overdue}
					</Box>
				) : (
					overdue
				)}
			</TableCell>
			<TableCell
				align="right"
				sx={figure}
			>
				{order.born_head_count}
			</TableCell>
			<TableCell
				align="right"
				title={outcomesOf(order)}
				sx={figure}
			>
				{lossesOf(order)}
			</TableCell>
			<TableCell
				onClick={(event) => event.stopPropagation()}
				sx={{ ...cell, px: 1, cursor: 'default' }}
			>
				<BirthOrderRowActions
					order={order}
					{...handlers}
				/>
			</TableCell>
		</TableRow>
	);
}

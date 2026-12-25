import { Box, Checkbox, Link, TableCell, TableRow } from '@mui/material';
import { useListingCellStyles } from '@/components/data-table/useListingCellStyles';
import type { BirthHistoryRecord } from '@/features/gestation/hooks/useBirthHistory';
import type { WeaningOrderSummary } from '@/features/weaning-orders/types';
import { EMPTY_VALUE } from '@/ui/herd/utils/herdFormat';
import { ageInDays, batchNameOf, blockedReason, plannedWeaning } from './atFootTableModel';

interface AtFootTableRowProps {
	record: BirthHistoryRecord;
	index: number;
	/** The open weaning order that holds the calf, when it is one of the list. */
	order: WeaningOrderSummary | undefined;
	selected: boolean;
	onToggle: () => void;
	onOpenOrder: (orderId: number) => void;
	/** Tags the calves of its batch; without batch there is nothing to open. */
	onTag?: () => void;
}

const SEX_LABELS: Record<string, string> = { M: 'Macho', H: 'Hembra' };
const linkSx = { fontSize: 'inherit', verticalAlign: 'baseline', fontWeight: 500 } as const;
const formatDate = (iso: string | null): string => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : EMPTY_VALUE);

/** One calf at foot in one line, one fact per cell: a click picks it for the weaning. */
export default function AtFootTableRow({ record, index, order, selected, onToggle, onOpenOrder, onTag }: AtFootTableRowProps) {
	const { cell, figure, indexSx, zebraBg, selectedBg } = useListingCellStyles();
	const blocked = blockedReason(record);
	const planned = plannedWeaning(order);
	const zebra = index % 2 === 1 ? zebraBg : undefined;

	return (
		<TableRow
			hover
			selected={selected}
			onClick={() => !blocked && onToggle()}
			sx={{ cursor: blocked ? 'default' : 'pointer', bgcolor: selected ? selectedBg : zebra }}
		>
			<TableCell
				title={blocked}
				sx={indexSx}
			>
				<Checkbox
					size="small"
					checked={selected}
					disabled={Boolean(blocked)}
					onClick={(event) => event.stopPropagation()}
					onChange={onToggle}
					sx={{ p: 0.5 }}
					slotProps={{ input: { 'aria-label': `Elegir ${record.calf_label}` } }}
				/>
			</TableCell>
			<TableCell
				title={record.calf_label}
				sx={{ ...figure, fontWeight: 600 }}
			>
				{record.calf_label}
			</TableCell>
			<TableCell sx={figure}>{record.mother_identification}</TableCell>
			<TableCell
				title={batchNameOf(record)}
				sx={cell}
			>
				{batchNameOf(record)}
			</TableCell>
			<TableCell sx={cell}>{SEX_LABELS[record.calf_sex ?? ''] ?? EMPTY_VALUE}</TableCell>
			<TableCell sx={figure}>{formatDate(record.birth_date)}</TableCell>
			<TableCell
				align="right"
				sx={figure}
			>
				{ageInDays(record) ?? EMPTY_VALUE}
			</TableCell>
			<TableCell
				align="right"
				title={record.calf_weight != null ? `Pesada el ${formatDate(record.calf_weighing_date)}` : 'No se pesó después de nacer'}
				sx={{ ...figure, color: record.calf_weight != null ? 'text.primary' : 'text.secondary' }}
			>
				{record.calf_weight != null ? `${record.calf_weight.toLocaleString('es-AR')} kg` : 'Sin pesar'}
			</TableCell>
			<TableCell
				title={blocked}
				sx={figure}
			>
				{!record.calf_is_tagged ? (
					<Link
						component="button"
						type="button"
						underline="hover"
						disabled={!onTag}
						onClick={(event) => {
							event.stopPropagation();
							onTag?.();
						}}
						sx={{ ...linkSx, color: 'tone.attention.main' }}
					>
						Falta caravana
					</Link>
				) : order ? (
					<Link
						component="button"
						type="button"
						underline="hover"
						onClick={(event) => {
							event.stopPropagation();
							onOpenOrder(order.id);
						}}
						sx={linkSx}
					>
						{order.code}
					</Link>
				) : (
					(record.open_order_code ?? EMPTY_VALUE)
				)}
			</TableCell>
			<TableCell
				title={order ? `Planificado para el ${formatDate(order.weaning_date)}` : undefined}
				sx={figure}
			>
				{planned?.late ? (
					<Box
						component="span"
						sx={{ px: 1, py: 0.375, borderRadius: '6px', fontWeight: 600, color: 'tone.attention.main', bgcolor: 'tone.attention.soft' }}
					>
						{planned.text}
					</Box>
				) : (
					(planned?.text ?? EMPTY_VALUE)
				)}
			</TableCell>
		</TableRow>
	);
}

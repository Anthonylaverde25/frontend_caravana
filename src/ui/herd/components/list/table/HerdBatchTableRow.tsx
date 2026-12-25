import { Box, IconButton, Link, TableCell, TableRow } from '@mui/material';
import { Link as RouterLink } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useListingCellStyles } from '@/components/data-table/useListingCellStyles';
import { StatusDot } from '@/components/status-tag/StatusTag';
import { Permission } from '@/core/access/permissions';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { isTerminalBatchType } from '@/core/batch-types/domain/terminalBatchTypes';
import { useCan } from '@/features/access/useCan';
import { serviceEntryLabel, serviceEntryTone } from '@/ui/gestation/components/service-entry/ServiceEntryChip';
import { useOriginState } from '@/hooks/useBackUrl';
import { EMPTY_VALUE, herdBatchPath } from '../../../utils/herdFormat';
import HerdBatchRowActions from '../row/HerdBatchRowActions';
import { batchNotices, daysInPaddock, weightCell } from './herdBatchTableModel';

export interface HerdBatchTableHandlers {
	onAddCaravans: (batch: Batch) => void;
	onWeighBatch: (batch: Batch) => void;
	onConsume: (batch: Batch) => void;
	onTagCalves: (batch: Batch) => void;
	onStartService: (batch: Batch) => void;
	onOpenServiceOrder: (serviceOrderId: number) => void;
}

interface HerdBatchTableRowProps extends HerdBatchTableHandlers {
	batch: Batch;
	index: number;
	expanded: boolean;
	onToggle: () => void;
	onMove: (batch: Batch) => void;
}

const linkSx = { fontSize: 'inherit', verticalAlign: 'baseline' } as const;

/** One own batch in one line, one fact per cell: the row opens its caravans, the name its page. */
export default function HerdBatchTableRow({
	batch,
	index,
	expanded,
	onToggle,
	onMove,
	onStartService,
	onOpenServiceOrder,
	...handlers
}: HerdBatchTableRowProps) {
	const { cell, figure, indexSx, zebraBg, groupBg } = useListingCellStyles();
	const origin = useOriginState();
	const canMove = useCan()(Permission.HERD_BATCHES_WRITE);
	const weight = weightCell(batch);
	const notices = batchNotices(batch);
	const service = batch.active_service_order;
	const paddock = batch.current_paddock;
	// The death and exit batches hold animals that are gone: they graze nowhere.
	const grazes = !isTerminalBatchType(batch.batch_type_code);
	const paddockName = paddock?.name ?? 'Sin potrero';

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
					aria-label={`${expanded ? 'Contraer' : 'Ver las caravanas de'} ${batch.name}`}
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
			<TableCell
				title={batch.name}
				sx={cell}
			>
				<Link
					component={RouterLink}
					to={herdBatchPath(batch.id)}
					state={origin}
					onClick={(event) => event.stopPropagation()}
					underline="hover"
					sx={{ fontWeight: 600 }}
				>
					{batch.name}
				</Link>
			</TableCell>
			<TableCell sx={cell}>{batch.activity_name ?? EMPTY_VALUE}</TableCell>
			<TableCell
				align="right"
				sx={{ ...figure, fontWeight: 600 }}
			>
				{batch.head_count.toLocaleString('es-AR')}
			</TableCell>
			<TableCell
				align="right"
				title={weight.hint}
				sx={{ ...figure, color: weight.muted ? 'text.secondary' : 'text.primary' }}
			>
				{weight.text}
			</TableCell>
			<TableCell
				title={canMove && grazes ? `${paddockName}: cambiar de potrero` : undefined}
				sx={cell}
			>
				{!grazes ? (
					EMPTY_VALUE
				) : canMove ? (
					<Link
						component="button"
						type="button"
						underline="hover"
						onClick={(event) => {
							event.stopPropagation();
							onMove(batch);
						}}
						sx={{ ...linkSx, color: paddock ? 'text.primary' : 'tone.attention.main' }}
					>
						{paddockName}
					</Link>
				) : (
					<Box
						component="span"
						sx={{ color: paddock ? 'text.primary' : 'tone.attention.main' }}
					>
						{paddockName}
					</Box>
				)}
			</TableCell>
			<TableCell
				align="right"
				sx={figure}
			>
				{daysInPaddock(batch) ?? EMPTY_VALUE}
			</TableCell>
			<TableCell
				title={service ? serviceEntryLabel(service.entry_kind) : undefined}
				sx={figure}
			>
				{service ? (
					<Box
						component="span"
						sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}
					>
						<StatusDot tone={serviceEntryTone(service.entry_kind)} />
						<Link
							component="button"
							type="button"
							underline="hover"
							onClick={(event) => {
								event.stopPropagation();
								onOpenServiceOrder(service.id);
							}}
							sx={{ ...linkSx, fontWeight: 500 }}
						>
							{service.code}
						</Link>
					</Box>
				) : batch.canStartService() ? (
					<Link
						component="button"
						type="button"
						underline="hover"
						onClick={(event) => {
							event.stopPropagation();
							onStartService(batch);
						}}
						sx={{ ...linkSx, fontWeight: 600 }}
					>
						Iniciar
					</Link>
				) : (
					EMPTY_VALUE
				)}
			</TableCell>
			<TableCell
				title={notices.map((notice) => notice.text).join(' · ') || undefined}
				sx={{ ...cell, color: notices[0]?.pending ? 'tone.attention.main' : 'text.primary' }}
			>
				{notices.length > 0
					? `${notices[0].text}${notices.length > 1 ? ` · +${notices.length - 1}` : ''}`
					: EMPTY_VALUE}
			</TableCell>
			<TableCell
				onClick={(event) => event.stopPropagation()}
				sx={{ ...cell, px: 1, cursor: 'default' }}
			>
				<HerdBatchRowActions
					compact
					batch={batch}
					onAddCaravans={() => handlers.onAddCaravans(batch)}
					onWeighBatch={() => handlers.onWeighBatch(batch)}
					onConsume={() => handlers.onConsume(batch)}
					onStartService={() => onStartService(batch)}
					onTagCalves={() => handlers.onTagCalves(batch)}
				/>
			</TableCell>
		</TableRow>
	);
}

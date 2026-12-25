import { IconButton, Link, TableCell, TableRow } from '@mui/material';
import { Link as RouterLink } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useListingCellStyles } from '@/components/data-table/useListingCellStyles';
import { EMPTY_VALUE, formatDate, herdBatchPath } from '@/ui/herd/utils/herdFormat';
import { useOriginState } from '@/hooks/useBackUrl';
import GestationBatchRowActions from '../row/GestationBatchRowActions';
import { daysToBirthLabel, type GestationTableEntry } from './gestationTableModel';

interface GestationTableRowProps {
	entry: GestationTableEntry;
	index: number;
	expanded: boolean;
	onToggle: () => void;
	onOpenServiceOrder: (serviceOrderId: number) => void;
}

/** One batch with pregnant females in one line: the row opens them, the name goes to the batch. */
export default function GestationTableRow({ entry, index, expanded, onToggle, onOpenServiceOrder }: GestationTableRowProps) {
	const { cell, figure, indexSx, zebraBg, groupBg } = useListingCellStyles();
	const origin = useOriginState();
	const { group, stats } = entry;
	const service = group.batch?.active_service_order;

	const count = (value: number, tone: 'attention' | 'danger') => (
		<TableCell
			align="right"
			sx={{ ...figure, ...(value > 0 && { color: `tone.${tone}.main`, fontWeight: 600 }) }}
		>
			{value || EMPTY_VALUE}
		</TableCell>
	);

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
					aria-label={`${expanded ? 'Contraer' : 'Ver los vientres de'} ${group.name}`}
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
				title={group.name}
				sx={cell}
			>
				<Link
					component={RouterLink}
					to={herdBatchPath(group.id)}
					state={origin}
					onClick={(event) => event.stopPropagation()}
					underline="hover"
					sx={{ fontWeight: 600, ...(group.isUnassigned && { color: 'tone.attention.main' }) }}
				>
					{group.name}
				</Link>
			</TableCell>
			<TableCell sx={cell}>{group.batch?.activity_name ?? EMPTY_VALUE}</TableCell>
			<TableCell
				align="right"
				sx={{ ...figure, fontWeight: 600 }}
			>
				{stats.total}
			</TableCell>
			<TableCell sx={{ ...figure, color: stats.earliestDueDate ? 'text.primary' : 'tone.attention.main' }}>
				{stats.earliestDueDate ? formatDate(stats.earliestDueDate) : 'Sin fecha'}
			</TableCell>
			<TableCell
				align="right"
				sx={figure}
			>
				{daysToBirthLabel(stats.earliestDueDate) ?? EMPTY_VALUE}
			</TableCell>
			{count(stats.imminentCount, 'attention')}
			{count(stats.overdueCount, 'danger')}
			{count(stats.highRiskCount, 'danger')}
			<TableCell
				onClick={(event) => event.stopPropagation()}
				sx={{ ...cell, px: 1, cursor: 'default' }}
			>
				<GestationBatchRowActions
					compact
					group={group}
					onOpenServiceOrder={service ? () => onOpenServiceOrder(service.id) : undefined}
				/>
			</TableCell>
		</TableRow>
	);
}

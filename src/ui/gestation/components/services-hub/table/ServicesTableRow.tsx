import type { ComponentProps } from 'react';
import { Box, Link, TableCell, TableRow } from '@mui/material';
import { useListingCellStyles } from '@/components/data-table/useListingCellStyles';
import { StatusDot } from '@/components/status-tag/StatusTag';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { EMPTY_VALUE } from '@/ui/herd/utils/herdFormat';
import { formatDay } from '../../../utils/reproductiveVerdict';
import { getServiceOrderPhase } from '../../../utils/serviceOrderPhase';
import { isNotStarted, queueDeadline, queueProgress, serviceMethodLabel } from '../../../utils/servicesQueue';
import { pinnedColumnSx } from '../queue/pinnedColumnSx';
import ServicesNextStepActions, { type QueueOrderHandlers } from '../queue/ServicesNextStepActions';
import { bullsInService, pregnantLabel, scannedFemales, startDay, tableDeadline } from './servicesTableModel';

interface ServicesTableRowProps extends QueueOrderHandlers {
	order: ServiceOrder;
	index: number;
	batchNames: string[];
	caravans: ComponentProps<typeof ServicesNextStepActions>['caravans'];
	isInsemination: boolean;
	isApproving: boolean;
}

/** One order in one line, one fact per cell; the row opens its detail. */
export default function ServicesTableRow({
	order,
	index,
	batchNames,
	caravans,
	isInsemination,
	isApproving,
	...handlers
}: ServicesTableRowProps) {
	const { cell, figure, indexSx, zebraBg } = useListingCellStyles();
	const zebra = index % 2 === 1;
	const phase = getServiceOrderPhase(order);
	const deadline = tableDeadline(order);
	const { scanned, total } = scannedFemales(order);
	const inseminations = order.insemination_summary;
	const allBatches = batchNames.join(' + ');
	const tagged = deadline.tone === 'danger' || deadline.tone === 'attention';

	return (
		<TableRow
			hover
			onClick={() => handlers.onView(order)}
			sx={{ cursor: 'pointer', bgcolor: zebra ? zebraBg : undefined }}
		>
			<TableCell sx={indexSx}>{index + 1}</TableCell>
			<TableCell sx={cell}>
				<Link
					component="button"
					type="button"
					underline="hover"
					onClick={(event) => {
						event.stopPropagation();
						handlers.onView(order);
					}}
					sx={{ fontSize: 'inherit', fontWeight: 600, fontVariantNumeric: 'tabular-nums', verticalAlign: 'baseline' }}
				>
					{order.code}
				</Link>
			</TableCell>
			<TableCell
				title={allBatches}
				sx={{ ...cell, fontWeight: 500 }}
			>
				{/* The row names one batch and counts the rest: a long name gives way, never the count. */}
				<Box
					component="span"
					sx={{ display: 'flex', gap: 0.5 }}
				>
					<Box
						component="span"
						sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}
					>
						{batchNames[0]}
					</Box>
					{batchNames.length > 1 && (
						<Box
							component="span"
							sx={{ flexShrink: 0 }}
						>
							{`y ${batchNames.length - 1} más`}
						</Box>
					)}
				</Box>
			</TableCell>
			<TableCell
				title={phase.detail ?? undefined}
				sx={cell}
			>
				<Box
					component="span"
					sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}
				>
					<StatusDot tone={phase.tone} />
					{phase.label}
				</Box>
			</TableCell>
			<TableCell
				align="right"
				title={serviceMethodLabel(order)}
				sx={figure}
			>
				{isInsemination
					? inseminations
						? `${inseminations.inseminated} de ${inseminations.females}`
						: EMPTY_VALUE
					: bullsInService(order) || EMPTY_VALUE}
			</TableCell>
			<TableCell
				align="right"
				sx={{ ...figure, fontWeight: 600 }}
			>
				{order.female_caravan_ids.length}
			</TableCell>
			<TableCell sx={figure}>{formatDay(startDay(order))}</TableCell>
			<TableCell
				align="right"
				sx={figure}
			>
				{isNotStarted(order) ? EMPTY_VALUE : `${scanned} de ${total}`}
			</TableCell>
			<TableCell
				align="right"
				title={scanned > 0 ? queueProgress(order).caption : undefined}
				sx={figure}
			>
				{pregnantLabel(order) ?? EMPTY_VALUE}
			</TableCell>
			<TableCell
				title={queueDeadline(order).caption}
				sx={{ ...figure, color: deadline.tone === 'muted' ? 'text.secondary' : 'text.primary' }}
			>
				{tagged ? (
					<Box
						component="span"
						sx={{
							px: 1,
							py: 0.375,
							borderRadius: '6px',
							fontWeight: 600,
							color: `tone.${deadline.tone}.main`,
							bgcolor: `tone.${deadline.tone}.soft`
						}}
					>
						{deadline.text}
					</Box>
				) : (
					deadline.text
				)}
			</TableCell>
			<TableCell sx={{ ...cell, px: 1, ...pinnedColumnSx(1, zebra ? zebraBg : 'transparent') }}>
				<ServicesNextStepActions
					variant="cell"
					order={order}
					batchName={allBatches}
					caravans={caravans}
					isApproving={isApproving}
					{...handlers}
				/>
			</TableCell>
		</TableRow>
	);
}

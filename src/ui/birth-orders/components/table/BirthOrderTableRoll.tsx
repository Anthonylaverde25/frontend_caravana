import { useMemo } from 'react';
import { Box, Button, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { SheetGrid } from '@/components/sheet-grid/SheetGrid';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { StatusDot } from '@/components/status-tag/StatusTag';
import type { BirthOrderWithRoll } from '@/features/birth-orders/types';
import { EMPTY_VALUE } from '@/ui/herd/utils/herdFormat';
import { dueLabel, formatDate, formatDateTime, stageLabel } from '../birthOrderFormat';
import { BIRTH_LINE_STATUS, birthLineResult, birthLineUrgency } from '../detail/BirthOrderRollTable';

/** Females shown in the open row; the rest are in the detail of the order. */
const SHOWN_ROWS = 10;

const COLUMNS: { label: string; width?: number }[] = [
	{ label: 'Vientre', width: 140 },
	{ label: 'Lote', width: 230 },
	{ label: 'Parto probable', width: 190 },
	{ label: 'Estadio', width: 90 },
	{ label: 'Estado', width: 180 },
	{ label: 'Resultado' },
	{ label: 'Fecha', width: 110 }
];

/** Who has it and what happened to the paper, in one line. */
const documentLine = (order: BirthOrderWithRoll): string =>
	[
		order.assignee?.name ?? order.responsable ?? 'Sin responsable',
		order.kind === 'REGISTERED'
			? `Registrada ${formatDateTime(order.created_at)}`
			: order.emitted_at
				? `Emitida ${formatDateTime(order.emitted_at)}`
				: 'Sin emitir',
		order.printed_at ? `Planilla impresa ${formatDateTime(order.printed_at)}` : null
	]
		.filter(Boolean)
		.join(' · ');

/** The females of an order inside its open row: the overdue and the pending first, by due date. */
export default function BirthOrderTableRoll({ order, onOpen }: { order: BirthOrderWithRoll; onOpen: () => void }) {
	const { headSx, indexSx, textCellSx, zebraBg } = useGridCellStyles();
	const animals = useMemo(
		() =>
			[...order.animals].sort(
				(a, b) =>
					birthLineUrgency(b.status) - birthLineUrgency(a.status) ||
					(a.estimated_due_date ?? '9999').localeCompare(b.estimated_due_date ?? '9999') ||
					(a.identification ?? '').localeCompare(b.identification ?? '')
			),
		[order.animals]
	);
	const line = { ...textCellSx, height: 36, fontSize: 'support', fontVariantNumeric: 'tabular-nums' } as const;

	return (
		<Box sx={{ p: 1.5 }}>
			<Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
				<Typography sx={{ flex: 1, minWidth: 220, fontSize: 'support', color: 'text.secondary' }}>
					{documentLine(order)}
				</Typography>
				{animals.length > SHOWN_ROWS && (
					<Button
						size="small"
						onClick={onOpen}
						sx={{ fontWeight: 600 }}
					>
						{`Ver los ${animals.length} vientres`}
					</Button>
				)}
			</Box>
			<SheetGrid
				minWidth={1080}
				sx={{ '& table': { tableLayout: 'fixed' } }}
			>
				<TableHead>
					<TableRow>
						<TableCell sx={indexSx}>#</TableCell>
						{COLUMNS.map(({ label, width }) => (
							<TableCell
								key={label}
								sx={{ ...headSx, width }}
							>
								{label}
							</TableCell>
						))}
					</TableRow>
				</TableHead>
				<TableBody>
					{animals.slice(0, SHOWN_ROWS).map((animal, index) => {
						const status = BIRTH_LINE_STATUS[animal.status];
						const result = birthLineResult(animal);

						return (
							<TableRow
								key={animal.id}
								sx={{ bgcolor: index % 2 === 1 ? zebraBg : undefined }}
							>
								<TableCell sx={indexSx}>{index + 1}</TableCell>
								<TableCell
									title={animal.category_label ?? undefined}
									sx={{ ...line, fontWeight: 600 }}
								>
									{animal.identification ?? `#${animal.caravan_id}`}
								</TableCell>
								<TableCell sx={line}>
									{animal.source_batch_name ?? 'Sin lote'}
									{animal.unplanned ? ' · fuera de la orden' : ''}
								</TableCell>
								<TableCell sx={line}>{dueLabel(animal.estimated_due_date)}</TableCell>
								<TableCell sx={line}>{stageLabel(animal.gestation_stage)}</TableCell>
								<TableCell sx={line}>
									<Box
										component="span"
										sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}
									>
										<StatusDot tone={status.tone} />
										{status.label}
									</Box>
								</TableCell>
								<TableCell sx={line}>{result}</TableCell>
								<TableCell sx={line}>{animal.event_date ? formatDate(animal.event_date) : EMPTY_VALUE}</TableCell>
							</TableRow>
						);
					})}
				</TableBody>
			</SheetGrid>
		</Box>
	);
}

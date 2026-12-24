import { useState } from 'react';
import {
	InputAdornment,
	Link,
	Stack,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	TextField,
	Typography
} from '@mui/material';
import { Link as RouterLink } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { SheetGrid } from '@/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from '@/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { daysLabel } from '@/core/paddocks/domain/rules/paddockRules';
import type { HerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import { EMPTY_VALUE, formatKg, herdBatchPath } from '@/ui/herd/utils/herdFormat';
import PaddockBatchActionsMenu from '../occupancy/PaddockBatchActionsMenu';
import { foldText } from '../table/paddockTableModel';
import { useOriginState } from '@/hooks/useBackUrl';

interface PaddockBatchesTabProps {
	paddock: PaddockOccupancy;
	batchesById: Map<number, Batch>;
	canMove: boolean;
	canStartService: boolean;
	actions: HerdNavigatorActions;
}

/** "Lotes": the batches in the paddock today, with what is done to each; the name opens its page. */
export default function PaddockBatchesTab({
	paddock,
	batchesById,
	canMove,
	canStartService,
	actions
}: PaddockBatchesTabProps) {
	const origin = useOriginState();
	const [search, setSearch] = useState('');
	const { headSx, indexSx, textCellSx, zebraBg } = useGridCellStyles();
	const visible = paddock.batches.filter((b) => foldText(b.name).includes(foldText(search)));
	const figure = { ...textCellSx, height: 46, fontVariantNumeric: 'tabular-nums' } as const;

	return (
		<>
			<Stack
				direction="row"
				flexWrap="wrap"
				alignItems="center"
				justifyContent="space-between"
				gap={1.5}
				sx={{ px: { xs: 2.5, md: 3.5 }, py: 1.75 }}
			>
				<TextField
					size="small"
					placeholder="Buscar lote"
					value={search}
					onChange={(event) => setSearch(event.target.value)}
					sx={{ minWidth: 280 }}
					slotProps={{
						htmlInput: { 'aria-label': 'Buscar lote' },
						input: {
							startAdornment: (
								<InputAdornment position="start">
									<FuseSvgIcon size={18}>heroicons-outline:magnifying-glass</FuseSvgIcon>
								</InputAdornment>
							)
						}
					}}
				/>
				<Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>
					{`${visible.length} ${visible.length === 1 ? 'lote' : 'lotes'}`}
				</Typography>
			</Stack>
			<SheetGrid
				minWidth={860}
				borderless
				sx={{ height: 'auto', borderTop: 1, borderTopColor: 'divider' }}
			>
				<TableHead>
					<TableRow>
						<TableCell sx={indexSx}>#</TableCell>
						<TableCell sx={headSx}>Lote</TableCell>
						{['Cabezas', 'Hembras', 'Machos', 'Peso', 'En el potrero'].map((label) => (
							<TableCell
								key={label}
								align="right"
								sx={{ ...headSx, width: 120 }}
							>
								{label}
							</TableCell>
						))}
						<TableCell sx={{ ...headSx, width: 130 }} />
					</TableRow>
				</TableHead>
				<TableBody>
					{visible.length === 0 && (
						<SheetGridEmptyRow colSpan={8}>
							{paddock.batches.length === 0
								? 'No tiene lotes asignados actualmente.'
								: 'Ningún lote coincide con la búsqueda.'}
						</SheetGridEmptyRow>
					)}
					{visible.map((batch, index) => (
						<TableRow
							key={batch.id}
							hover
							sx={{ bgcolor: index % 2 === 1 ? zebraBg : undefined }}
						>
							<TableCell sx={indexSx}>{index + 1}</TableCell>
							<TableCell sx={{ ...textCellSx, fontWeight: 600 }}>
								<Link
									component={RouterLink}
									to={herdBatchPath(batch.id)}
									state={origin}
									underline="hover"
									color="text.primary"
								>
									{batch.name}
								</Link>
							</TableCell>
							{[
								String(batch.heads),
								batch.females ? String(batch.females) : EMPTY_VALUE,
								batch.heads - batch.females > 0 ? String(batch.heads - batch.females) : EMPTY_VALUE,
								formatKg(batch.totalKg || null, 0),
								batch.days === null
									? EMPTY_VALUE
									: batch.days === 0
										? 'Desde hoy'
										: daysLabel(batch.days)
							].map((value, column) => (
								<TableCell
									key={column}
									align="right"
									sx={figure}
								>
									{value}
								</TableCell>
							))}
							<TableCell
								align="right"
								sx={{ ...textCellSx, '& > *': { justifyContent: 'flex-end' } }}
							>
								<PaddockBatchActionsMenu
									occupant={batch}
									paddock={paddock}
									batch={batchesById.get(batch.id)}
									canMove={canMove}
									canStartService={canStartService}
									actions={actions}
									showOpen={false}
								/>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</SheetGrid>
		</>
	);
}

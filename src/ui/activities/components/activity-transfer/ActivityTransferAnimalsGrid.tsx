import React from 'react';
import { Checkbox, TableBody, TableCell, TableHead, TableRow, Tooltip } from '@mui/material';
import SheetGrid, { type SheetGridHeight } from '@/components/sheet-grid/SheetGrid';
import SheetGridEmptyRow from '@/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { CategoryOption } from '@/features/categories/categoryLabels';
import type { AssignedBatch, TransferAnimalRow } from './activityTransfer';
import type { DestinationOptions } from './useTransferAssignments';
import ActivityTransferAnimalRow, { type ChuteRowProps } from './ActivityTransferAnimalRow';

interface ActivityTransferAnimalsGridProps {
	rows: TransferAnimalRow[];
	chosen: Set<number>;
	/** A search or a filter is on: the empty message says so. */
	filtered: boolean;
	onSetMany: (ids: number[], on: boolean) => void;
	/** Target categories each animal may take, by caravan id. */
	targetOptions: Map<number, CategoryOption[]>;
	targets: Record<number, string>;
	onTargetChange: (caravanId: number, key: string) => void;
	/** The batches each animal may go to, by caravan id. */
	destinationOptions: Map<number, DestinationOptions[]>;
	assignments: Record<number, AssignedBatch>;
	onDestinationChange: (caravanId: number, batch: AssignedBatch | null) => void;
	onDestinationCreate: (caravanId: number) => void;
	/** The category is decided at the chute: "Categoría destino" does not apply. */
	atChute: boolean;
	/** Registering: the chute cells of each row; absent when ordering. */
	chuteOf?: (row: TransferAnimalRow) => ChuteRowProps;
	maxHeight?: SheetGridHeight;
}

const COLUMNS = 11;
const COLUMNS_REGISTERING = 12;
const NO_OPTIONS: CategoryOption[] = [];
const NO_DESTINATIONS: DestinationOptions[] = [];

/** The animals of the source batch, one per row, ticked to be transferred with their target category. */
export const ActivityTransferAnimalsGrid: React.FC<ActivityTransferAnimalsGridProps> = ({
	rows,
	chosen,
	filtered,
	onSetMany,
	targetOptions,
	targets,
	onTargetChange,
	destinationOptions,
	assignments,
	onDestinationChange,
	onDestinationCreate,
	atChute,
	chuteOf,
	maxHeight
}) => {
	const { headSx } = useGridCellStyles();
	const selectable = rows.filter((r) => r.tagged).map((r) => r.id);
	const picked = selectable.filter((id) => chosen.has(id)).length;

	return (
		<SheetGrid
			minWidth={chuteOf ? 1720 : 1460}
			maxHeight={maxHeight}
		>
			<TableHead>
				<TableRow>
					<TableCell
						align="center"
						sx={{ ...headSx, width: 44, px: 0 }}
					>
						<Tooltip title={filtered ? 'Todas las visibles' : 'Todo el lote'}>
							<span>
								<Checkbox
									size="small"
									checked={selectable.length > 0 && picked === selectable.length}
									indeterminate={picked > 0 && picked < selectable.length}
									disabled={selectable.length === 0}
									onChange={(e) => onSetMany(selectable, e.target.checked)}
								/>
							</span>
						</Tooltip>
					</TableCell>
					<TableCell sx={{ ...headSx, minWidth: 150 }}>Caravana</TableCell>
					<TableCell sx={{ ...headSx, width: 90 }}>Sexo</TableCell>
					<TableCell sx={{ ...headSx, width: 110 }}>Condición</TableCell>
					<TableCell sx={{ ...headSx, minWidth: 160 }}>Categoría</TableCell>
					<TableCell sx={{ ...headSx, width: 240 }}>Categoría destino</TableCell>
					<TableCell sx={{ ...headSx, width: 220 }}>Lote destino</TableCell>
					{chuteOf ? (
						<>
							<TableCell sx={{ ...headSx, width: 120 }}>Peso nuevo (kg)</TableCell>
							<TableCell sx={{ ...headSx, width: 150 }}>Dientes</TableCell>
							<TableCell sx={{ ...headSx, minWidth: 180 }}>Observación</TableCell>
						</>
					) : (
						<>
							<TableCell sx={{ ...headSx, width: 80 }}>Dientes</TableCell>
							<TableCell sx={{ ...headSx, width: 100 }}>Peso (kg)</TableCell>
						</>
					)}
					<TableCell sx={{ ...headSx, minWidth: 160 }}>Estado</TableCell>
					<TableCell sx={{ ...headSx, width: 48 }} />
				</TableRow>
			</TableHead>
			<TableBody>
				{rows.length === 0 ? (
					<SheetGridEmptyRow colSpan={chuteOf ? COLUMNS_REGISTERING : COLUMNS}>
						{filtered
							? 'Ningún animal coincide con la búsqueda.'
							: 'Este lote no tiene animales para transferir.'}
					</SheetGridEmptyRow>
				) : (
					rows.map((row, index) => (
						<ActivityTransferAnimalRow
							key={row.id}
							row={row}
							index={index}
							chosen={chosen.has(row.id)}
							onToggle={() => onSetMany([row.id], !chosen.has(row.id))}
							targetOptions={targetOptions.get(row.id) ?? NO_OPTIONS}
							targetKey={targets[row.id]}
							onTargetChange={(key) => onTargetChange(row.id, key)}
							destinationOptions={destinationOptions.get(row.id) ?? NO_DESTINATIONS}
							destination={assignments[row.id] ?? null}
							onDestinationChange={(batch) => onDestinationChange(row.id, batch)}
							onDestinationCreate={() => onDestinationCreate(row.id)}
							atChute={atChute}
							chute={chuteOf?.(row)}
						/>
					))
				)}
			</TableBody>
		</SheetGrid>
	);
};

export default ActivityTransferAnimalsGrid;

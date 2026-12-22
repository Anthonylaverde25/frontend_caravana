import { Skeleton, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { SheetGrid } from '@/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from '@/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { paddockMovements } from '@/core/paddocks/domain/rules/paddockMovements';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { usePaddockHistory } from '@/features/paddocks/hooks/usePaddockOccupancy';
import HerdBatchSection from '@/ui/herd/components/detail/summary/HerdBatchSection';
import { EMPTY_VALUE } from '@/ui/herd/utils/herdFormat';

/** "Movimientos": every entry and exit of the paddock, newest first. */
export default function PaddockMovementsTab({ paddockId }: { paddockId: number }) {
	const { data: stays, isLoading, isError } = usePaddockHistory(paddockId);
	const { headSx, indexSx, textCellSx } = useGridCellStyles();
	const movements = paddockMovements(stays ?? []);

	return (
		<HerdBatchSection title="Movimientos">
			{isLoading ? (
				<Skeleton
					variant="rounded"
					height={240}
				/>
			) : (
				<SheetGrid minWidth={600}>
					<TableHead>
						<TableRow>
							<TableCell sx={indexSx}>#</TableCell>
							<TableCell sx={{ ...headSx, width: 120 }}>Fecha</TableCell>
							<TableCell sx={{ ...headSx, width: 120 }}>Movimiento</TableCell>
							<TableCell sx={headSx}>Lote</TableCell>
							<TableCell sx={{ ...headSx, width: 280 }}>Salida</TableCell>
						</TableRow>
					</TableHead>
					<TableBody>
						{movements.length === 0 && (
							<SheetGridEmptyRow colSpan={5}>
								{isError
									? 'No se pudieron cargar los movimientos.'
									: 'Todavía no tiene movimientos registrados.'}
							</SheetGridEmptyRow>
						)}
						{movements.map((movement, index) => (
							<TableRow
								key={movement.key}
								hover
							>
								<TableCell sx={indexSx}>{index + 1}</TableCell>
								<TableCell sx={textCellSx}>{formatDate(movement.date)}</TableCell>
								<TableCell sx={textCellSx}>{movement.kind}</TableCell>
								<TableCell sx={{ ...textCellSx, fontWeight: 600 }}>{movement.batchName}</TableCell>
								<TableCell sx={{ ...textCellSx, color: 'text.secondary' }}>
									{movement.exitLabel ?? EMPTY_VALUE}
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</SheetGrid>
			)}
		</HerdBatchSection>
	);
}

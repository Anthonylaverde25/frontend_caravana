import { Skeleton, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { SheetGrid } from '@/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from '@/components/sheet-grid/SheetGridEmptyRow';
import { SheetGridStatusCell } from '@/components/sheet-grid/SheetGridStatusCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { daysLabel, formatDate, formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { EXTENT_LABEL, waterTendencyLabel } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import { usePaddockWaterloggings } from '@/features/paddocks/hooks/usePaddockWaterloggings';
import HerdBatchSection, { HerdBatchSectionAction } from '@/ui/herd/components/detail/summary/HerdBatchSection';
import { EMPTY_VALUE } from '@/ui/herd/utils/herdFormat';
import RowActionsMenu from '@/ui/items/components/settings/RowActionsMenu';
import type { WaterloggingRequest } from '../waterlogging/WaterloggingDialogs';

interface PaddockWaterloggingTabProps {
	paddock: PaddockOccupancy;
	canWrite: boolean;
	onRequest: (request: WaterloggingRequest) => void;
}

const COLUMNS = 8;

/** "Anegamiento": every time the paddock was under water, newest first. */
export default function PaddockWaterloggingTab({ paddock, canWrite, onRequest }: PaddockWaterloggingTabProps) {
	const { data: records = [], isLoading, isError } = usePaddockWaterloggings(paddock.id);
	const { headSx, indexSx, textCellSx } = useGridCellStyles();
	const cell = { ...textCellSx, whiteSpace: 'normal', py: 1 } as const;
	const water = paddock.waterlogging;
	const told = waterTendencyLabel(paddock);

	return (
		<HerdBatchSection
			title="Anegamiento"
			actions={
				canWrite && (
					<>
						<HerdBatchSectionAction
							label="Cargar uno anterior"
							onClick={() => onRequest({ paddock, step: 'past' })}
						/>
						<HerdBatchSectionAction
							label={water ? 'Ya no tiene agua' : 'Marcar anegado'}
							icon={water ? null : 'plus'}
							onClick={() =>
								onRequest(water ? { paddock, step: 'gone', water } : { paddock, step: 'mark' })
							}
						/>
					</>
				)
			}
		>
			{told && <Typography sx={{ mb: 1.5, fontSize: '0.82rem', color: 'text.secondary' }}>{told}</Typography>}
			{isLoading ? (
				<Skeleton
					variant="rounded"
					height={200}
				/>
			) : (
				<SheetGrid minWidth={860}>
					<TableHead>
						<TableRow>
							<TableCell sx={indexSx}>#</TableCell>
							<TableCell sx={{ ...headSx, width: 150 }}>Qué se anegó</TableCell>
							<TableCell sx={{ ...headSx, width: 130 }}>Con agua</TableCell>
							<TableCell sx={{ ...headSx, width: 110 }}>Desde</TableCell>
							<TableCell sx={{ ...headSx, width: 130 }}>Hasta</TableCell>
							<TableCell sx={{ ...headSx, width: 96 }}>Duró</TableCell>
							<TableCell sx={headSx}>Observaciones</TableCell>
							<TableCell sx={{ ...headSx, width: 48 }} />
						</TableRow>
					</TableHead>
					<TableBody>
						{records.length === 0 && (
							<SheetGridEmptyRow colSpan={COLUMNS}>
								{isError ? 'No se pudo cargar el anegamiento.' : 'Sin anegamientos cargados.'}
							</SheetGridEmptyRow>
						)}
						{records.map((record, index) => (
							<TableRow
								key={record.id}
								hover
							>
								<TableCell sx={indexSx}>{index + 1}</TableCell>
								<TableCell sx={{ ...cell, fontWeight: 600 }}>{EXTENT_LABEL[record.extent]}</TableCell>
								<TableCell sx={cell}>
									{formatHa(record.extent === 'TOTAL' ? paddock.areaHa : record.areaHa) ??
										EMPTY_VALUE}
								</TableCell>
								<TableCell sx={cell}>{formatDate(record.startedOn)}</TableCell>
								<TableCell sx={cell}>
									{record.endedOn ? formatDate(record.endedOn) : 'Sigue con agua'}
								</TableCell>
								<TableCell sx={cell}>{daysLabel(record.days)}</TableCell>
								<TableCell sx={{ ...cell, color: 'text.secondary' }}>
									{record.notes ?? EMPTY_VALUE}
								</TableCell>
								<SheetGridStatusCell>
									{canWrite && (
										<RowActionsMenu
											actions={[
												{
													label: 'Corregir',
													onClick: () =>
														onRequest({ paddock, step: 'correct', water: record })
												},
												{
													label: 'Borrar',
													onClick: () => onRequest({ paddock, step: 'remove', water: record })
												}
											]}
										/>
									)}
								</SheetGridStatusCell>
							</TableRow>
						))}
					</TableBody>
				</SheetGrid>
			)}
		</HerdBatchSection>
	);
}

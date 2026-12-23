import { Skeleton, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { daysLabel, formatDate, formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { EXTENT_LABEL, waterTendencyLabel } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import { usePaddockWaterloggings } from '@/features/paddocks/hooks/usePaddockWaterloggings';
import { EMPTY_VALUE } from '@/ui/herd/utils/herdFormat';
import RowActionsMenu from '@/ui/items/components/settings/RowActionsMenu';
import { lineCellSx, lineHeadSx } from './lineTableSx';
import PaddockLandSection, { LandEmpty, LandTable } from './PaddockLandSection';
import TextAction from './TextAction';
import type { WaterloggingRequest } from '../waterlogging/WaterloggingDialogs';

interface PaddockWaterloggingSectionProps {
	paddock: PaddockOccupancy;
	canWrite: boolean;
	onRequest: (request: WaterloggingRequest) => void;
}

/** "Anegamiento": every time the paddock was under water, newest first. */
export default function PaddockWaterloggingSection({ paddock, canWrite, onRequest }: PaddockWaterloggingSectionProps) {
	const { data: records = [], isLoading, isError } = usePaddockWaterloggings(paddock.id);
	const water = paddock.waterlogging;
	const told = waterTendencyLabel(paddock);

	return (
		<PaddockLandSection
			title="Anegamiento"
			summary={told}
			actions={
				canWrite && (
					<>
						<TextAction onClick={() => onRequest({ paddock, step: 'past' })}>
							Cargar uno anterior
						</TextAction>
						<TextAction
							onClick={() =>
								onRequest(water ? { paddock, step: 'gone', water } : { paddock, step: 'mark' })
							}
						>
							{water ? 'Ya no tiene agua' : 'Marcar anegado'}
						</TextAction>
					</>
				)
			}
		>
			{isLoading ? (
				<Skeleton
					variant="rounded"
					height={200}
				/>
			) : records.length === 0 ? (
				<LandEmpty>{isError ? 'No se pudo cargar el anegamiento.' : 'Sin anegamientos cargados.'}</LandEmpty>
			) : (
				<LandTable minWidth={620}>
					<TableHead>
						<TableRow>
							<TableCell sx={{ ...lineHeadSx, width: 150 }}>Qué se anegó</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: 130 }}>Con agua</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: 110 }}>Desde</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: 130 }}>Hasta</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: 96 }}>Duró</TableCell>
							<TableCell sx={lineHeadSx}>Observaciones</TableCell>
							<TableCell sx={{ ...lineHeadSx, width: 48 }} />
						</TableRow>
					</TableHead>
					<TableBody>
						{records.map((record) => (
							<TableRow key={record.id}>
								<TableCell sx={{ ...lineCellSx, fontWeight: 600 }}>
									{EXTENT_LABEL[record.extent]}
								</TableCell>
								<TableCell sx={lineCellSx}>
									{formatHa(record.extent === 'TOTAL' ? paddock.areaHa : record.areaHa) ??
										EMPTY_VALUE}
								</TableCell>
								<TableCell sx={lineCellSx}>{formatDate(record.startedOn)}</TableCell>
								<TableCell sx={lineCellSx}>
									{record.endedOn ? formatDate(record.endedOn) : 'Sigue con agua'}
								</TableCell>
								<TableCell sx={lineCellSx}>{daysLabel(record.days)}</TableCell>
								<TableCell sx={{ ...lineCellSx, color: 'text.secondary' }}>
									{record.notes ?? EMPTY_VALUE}
								</TableCell>
								<TableCell
									sx={{ ...lineCellSx, py: 0.75 }}
									align="right"
								>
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
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</LandTable>
			)}
		</PaddockLandSection>
	);
}

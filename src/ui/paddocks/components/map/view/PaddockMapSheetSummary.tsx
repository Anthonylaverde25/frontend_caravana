import { Box, Button, Typography } from '@mui/material';
import type { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { measuredArea, signedPct } from '@/core/paddocks/domain/rules/boundaryRules';
import { nextActionLabel } from '@/core/paddocks/domain/rules/paddockMapRules';
import { daysLabel, formatDate, formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { usePaddockHistory } from '@/features/paddocks/hooks/usePaddockOccupancy';
import { useAdoptMeasuredAction } from '../../shared/useAdoptMeasuredAction';
import { movableBatchesOf, type MovableBatch } from '../move/usePaddocksMapMove';
import MapPanelRow from './MapPanelRow';
import PaddockMapUseRow from './PaddockMapUseRow';

interface PaddockMapSheetSummaryProps {
	paddock: Paddock;
	/** Null for an archived paddock: it has no state today. */
	occupancy: PaddockOccupancy | null;
	drawnBy: string | null;
	/** Name of another paddock that can receive a batch today. */
	firstReady: string | null;
	canEditArea: boolean;
	/** Null when the user may not move batches. */
	onMove: ((batch: MovableBatch) => void) | null;
}

const headsLabel = (heads: number) => `${heads.toLocaleString('es-AR')} ${heads === 1 ? 'cabeza' : 'cabezas'}`;

const titleSx = { fontSize: '0.82rem', fontWeight: 600 } as const;

/** The batches inside, each with «Mover». */
function Batches({ occupancy, onMove }: Pick<PaddockMapSheetSummaryProps, 'onMove'> & { occupancy: PaddockOccupancy }) {
	return (
		<Box>
			<Typography
				component="h3"
				sx={titleSx}
			>
				Lotes adentro
			</Typography>
			{movableBatchesOf(occupancy).map((batch) => (
				<Box
					key={batch.id}
					sx={{
						display: 'flex',
						alignItems: 'center',
						gap: 1.25,
						minHeight: 56,
						borderBottom: 1,
						borderColor: 'divider'
					}}
				>
					<Box sx={{ flex: 1, minWidth: 0 }}>
						<Typography sx={{ fontSize: '0.875rem', fontWeight: 600 }}>{batch.name}</Typography>
						<Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
							{headsLabel(batch.heads)}
						</Typography>
					</Box>
					{onMove && (
						<Button
							variant="outlined"
							color="inherit"
							onClick={() => onMove(batch)}
							sx={{ borderRadius: '8px', borderColor: 'divider', textTransform: 'none', fontWeight: 600 }}
						>
							Mover
						</Button>
					)}
				</Box>
			))}
		</Box>
	);
}

/** The last batches of an empty paddock: the ones that left on its last day in use. */
function LastBatches({ paddockId, leftOn }: { paddockId: number; leftOn: string }) {
	const { data: stays } = usePaddockHistory(paddockId);
	const names = [
		...new Set((stays ?? []).filter((s) => s.leftOn === leftOn).map((s) => s.batchName ?? 'Lote sin nombre'))
	];

	return names.length === 0 ? null : (
		<MapPanelRow
			label={names.length > 1 ? 'Últimos lotes' : 'Último lote'}
			value={names.join(', ')}
			detail={`Hasta el ${formatDate(leftOn)}`}
		/>
	);
}

/** Summary of the chosen paddock, one fact under the other. */
export default function PaddockMapSheetSummary({
	paddock,
	occupancy,
	drawnBy,
	firstReady,
	canEditArea,
	onMove
}: PaddockMapSheetSummaryProps) {
	const { adopt, pending } = useAdoptMeasuredAction();
	const measured = measuredArea(paddock);
	const declared = formatHa(paddock.areaHa);
	const target = paddock.effectiveRestTargetDays;

	return (
		<Box sx={{ px: 2.5, py: 2 }}>
			{occupancy && occupancy.batches.length > 0 && (
				<Batches
					occupancy={occupancy}
					onMove={onMove}
				/>
			)}
			{occupancy?.kind === 'PASTURE' && <PaddockMapUseRow paddock={occupancy} />}
			{target !== null && (
				<MapPanelRow
					label="Descanso objetivo"
					value={daysLabel(target)}
					detail={paddock.restTargetDays === null ? 'Por defecto' : undefined}
				/>
			)}
			{occupancy?.isOccupied && occupancy.headsPerHa !== null && (
				<MapPanelRow
					label="Carga"
					value={`${occupancy.headsPerHa.toLocaleString('es-AR')} cab/ha`}
					detail={`${occupancy.heads.toLocaleString('es-AR')} cab. en ${declared}`}
				/>
			)}
			{occupancy?.isOccupied && !!occupancy.totalKg && (
				<MapPanelRow
					label="Kilos en pie"
					value={`${Math.round(occupancy.totalKg).toLocaleString('es-AR')} kg`}
				/>
			)}
			{occupancy && !occupancy.isOccupied && occupancy.lastLeftOn && (
				<LastBatches
					paddockId={paddock.id}
					leftOn={occupancy.lastLeftOn}
				/>
			)}
			{measured && (
				<MapPanelRow
					label="Medidas en el mapa"
					value={formatHa(paddock.measuredAreaHa) ?? '—'}
					detail={
						declared
							? `${measured.gapPct === null ? '' : `${signedPct(measured.gapPct)} `}frente a ${declared} declaradas`
							: 'Sin superficie declarada'
					}
					action={
						canEditArea &&
						measured.adoptable && (
							<Button
								size="small"
								disabled={pending}
								onClick={() => adopt(paddock)}
								sx={{ mr: -0.75, fontWeight: 600, textTransform: 'none' }}
							>
								{declared ? 'Usar las medidas' : 'Usar como superficie'}
							</Button>
						)
					}
				/>
			)}
			{occupancy && (
				<Box sx={{ pt: 2 }}>
					<Typography
						component="h3"
						sx={titleSx}
					>
						Próxima acción
					</Typography>
					<Typography sx={{ mt: 0.5, fontSize: '0.875rem' }}>
						{nextActionLabel(occupancy, firstReady)}
					</Typography>
				</Box>
			)}
			{drawnBy && (
				<Typography
					variant="caption"
					color="text.secondary"
					sx={{ display: 'block', mt: 2 }}
				>
					Contorno dibujado por {drawnBy}
				</Typography>
			)}
		</Box>
	);
}

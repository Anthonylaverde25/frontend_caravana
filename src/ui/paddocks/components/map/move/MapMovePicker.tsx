import { ButtonBase, Typography } from '@mui/material';
import type { OccupancyOverview, PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { isReadyToGraze, restProgressLabel, standingCrop } from '@/core/paddocks/domain/rules/paddockMapRules';
import { waterLabel } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import { sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';
import { sortPaddocks } from '../../occupancy/sortPaddocks';
import MapPanelHeader from '../view/MapPanelHeader';
import { type MapMove, movableBatchesOf, type MovableBatch } from './usePaddocksMapMove';

interface MapMovePickerProps {
	move: MapMove;
	overview: OccupancyOverview;
	onBatch: (batch: MovableBatch) => void;
	onDestination: (paddockId: number) => void;
	onCancel: () => void;
}

interface Choice {
	key: string;
	title: string;
	detail: string;
	onPick: () => void;
}

const headsLabel = (heads: number) => (heads > 0 ? `${heads.toLocaleString('es-AR')} cab.` : 'vacío');

/** Rested ones first, then the other empty ones, the occupied, the pens, and last the ones growing a crop. */
const destinationRank = (paddock: PaddockOccupancy) => {
	if (standingCrop(paddock)) return 4;

	if (paddock.kind === 'PEN') return 3;

	if (paddock.isOccupied) return 2;

	return isReadyToGraze(paddock) ? 0 : 1;
};

const stateDetail = (paddock: PaddockOccupancy) => {
	if (standingCrop(paddock)) return restProgressLabel(paddock);

	if (paddock.isOccupied) return `Ocupado, ${headsLabel(paddock.heads)}`;

	return paddock.kind === 'PEN' ? 'Corral vacío' : restProgressLabel(paddock);
};

const destinationDetail = (paddock: PaddockOccupancy) =>
	[stateDetail(paddock), paddock.waterlogging && waterLabel(paddock.waterlogging)].filter(Boolean).join(' · ');

/** The missing half of a move, as a list beside the map: which batch goes, or to which paddock. */
export default function MapMovePicker({ move, overview, onBatch, onDestination, onCancel }: MapMovePickerProps) {
	const { batch } = move;
	const paddocks = sortPaddocks(overview.paddocks);

	const batchChoices = (): Choice[] => {
		const inPaddocks = paddocks
			.filter((p) => p.id !== move.toId && (move.fromPaddockId === null || p.id === move.fromPaddockId))
			.flatMap((p) =>
				movableBatchesOf(p).map((b) => ({
					key: String(b.id),
					title: `${b.name} · ${headsLabel(b.heads)}`,
					detail: `${p.name}, ${sinceLabel(p.batches.find((o) => o.id === b.id)?.days ?? 0)}`,
					onPick: () => onBatch(b)
				}))
			);
		const loose = move.fromPaddockId === null ? overview.withoutPaddock : [];

		return [
			...inPaddocks,
			...loose.map((b) => ({
				key: String(b.id),
				title: `${b.name} · ${headsLabel(b.heads)}`,
				detail: 'Sin potrero',
				onPick: () => onBatch({ id: b.id, name: b.name, heads: b.heads, fromId: null })
			}))
		];
	};
	const destinationChoices = (): Choice[] =>
		paddocks
			.filter((p) => p.id !== batch?.fromId)
			.sort((a, b) => destinationRank(a) - destinationRank(b))
			.map((p) => ({
				key: String(p.id),
				title: p.name,
				detail: destinationDetail(p),
				onPick: () => onDestination(p.id)
			}));
	const choices = batch ? destinationChoices() : batchChoices();

	return (
		<>
			<MapPanelHeader
				title={batch ? `¿A qué potrero va ${batch.name}?` : '¿Qué lote movés?'}
				detail={
					batch
						? 'Tocalo en el mapa o elegilo acá. Primero, los que ya cumplieron su descanso.'
						: 'Tocá su potrero en el mapa o elegilo acá.'
				}
				closeLabel="Cancelar el movimiento"
				onClose={onCancel}
				divider
			/>
			<div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4">
				{choices.length === 0 && (
					<Typography sx={{ py: 2, fontSize: '0.84rem', color: 'text.secondary' }}>
						{batch ? 'No hay otro potrero activo.' : 'No hay lotes para mover.'}
					</Typography>
				)}
				{choices.map((choice) => (
					<ButtonBase
						key={choice.key}
						onClick={choice.onPick}
						sx={{
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'flex-start',
							justifyContent: 'center',
							width: '100%',
							minHeight: 56,
							py: 0.75,
							textAlign: 'left',
							borderBottom: 1,
							borderColor: 'divider',
							'&:hover': { bgcolor: 'action.hover' }
						}}
					>
						<Typography sx={{ fontSize: '0.875rem', fontWeight: 600 }}>{choice.title}</Typography>
						<Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>{choice.detail}</Typography>
					</ButtonBase>
				))}
			</div>
		</>
	);
}

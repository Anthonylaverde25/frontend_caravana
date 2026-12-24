import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Paper } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import type { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import type { PaddockBoundary } from '@/core/paddocks/domain/entities/PaddockBoundary';
import type { OccupancyOverview, PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { isReadyToGraze } from '@/core/paddocks/domain/rules/paddockMapRules';
import { useCan } from '@/features/access/useCan';
import { useBatches } from '@/features/batches/hooks/useBatches';
import CreateBatchDialog from '@/ui/batches/components/CreateBatchDialog';
import { useHerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import { paddockProfilePath } from '@/ui/ximon/ximonRoutes';
import BringBatchesDialog from '../../bring/BringBatchesDialog';
import PaddockBatchDialogs from '../../occupancy/PaddockBatchDialogs';
import { addBatchItems, releaseBullsItems, wholePaddockItems } from '../../occupancy/paddockMenuItems';
import { sortPaddocks } from '../../occupancy/sortPaddocks';
import { waterloggingItems } from '../../waterlogging/waterloggingRequests';
import MapMoveConfirm from '../move/MapMoveConfirm';
import MapMovePicker from '../move/MapMovePicker';
import { movableBatchesOf, type usePaddocksMapMove } from '../move/usePaddocksMapMove';
import PaddockMapSheet from './PaddockMapSheet';
import { useOriginState } from '@/hooks/useBackUrl';

interface PaddocksMapSidePanelProps {
	boundaries: PaddockBoundary[];
	/** The chosen paddock, archived ones included. */
	paddock: Paddock | null;
	overview: OccupancyOverview;
	occupancyById: Map<number, PaddockOccupancy>;
	moving: ReturnType<typeof usePaddocksMapMove>;
	onSelect: (paddockId: number | null) => void;
}

/** Beside the map: the chosen paddock's sheet or, while a batch moves, the move. */
export default function PaddocksMapSidePanel({
	boundaries,
	paddock,
	overview,
	occupancyById,
	moving,
	onSelect
}: PaddocksMapSidePanelProps) {
	const navigate = useNavigate();
	const origin = useOriginState();
	const can = useCan();
	const canMove = can(Permission.HERD_BATCHES_WRITE);
	const { data: batchData } = useBatches(undefined, undefined, 'own');
	const actions = useHerdNavigatorActions();
	const [dialog, setDialog] = useState<'create' | 'bring' | null>(null);

	const ownBatches = useMemo(
		() => (Array.isArray(batchData) ? batchData.filter((b) => b && b.provider_id == null) : []),
		[batchData]
	);
	const looseBatches = useMemo(() => [...overview.withoutPaddock, ...overview.emptyWithoutPaddock], [overview]);
	const occupancy = paddock ? (occupancyById.get(paddock.id) ?? null) : null;
	const { move } = moving;
	const panelRef = useRef<HTMLDivElement>(null);
	const isMoving = move !== null;

	// In «Hacienda Propia» the map can end below the window: its buttons have to be in sight.
	useEffect(() => {
		panelRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
	}, [paddock?.id, isMoving]);

	const destination = move?.toId ? (occupancyById.get(move.toId) ?? null) : null;

	/** One batch moves on the map; several go together, in «Rotar potrero». */
	const rotate = (from: PaddockOccupancy) =>
		from.batches.length === 1 ? moving.start({ batch: movableBatchesOf(from)[0] }) : actions.rotate(from);

	const moreItems = occupancy
		? [
				...releaseBullsItems(occupancy, can(Permission.BREEDING_SERVICES_WRITE), () =>
					actions.releaseBulls(occupancy)
				),
				// «Rotar» has its own button.
				...wholePaddockItems({
					paddock: occupancy,
					canMove: false,
					canWeigh: can(Permission.HERD_WEIGHINGS_WRITE),
					onRotate: () => rotate(occupancy),
					onWeigh: () => actions.weighPaddock(occupancy)
				}),
				...waterloggingItems(occupancy, canMove, actions.recordWater)
			]
		: [];
	const addItems = occupancy
		? [
				...(canMove && !occupancy.isOccupied
					? [
							{
								label: 'Traer un lote',
								detail: 'Elegís cuál y se confirma en el mapa',
								icon: 'heroicons-outline:arrows-right-left',
								onSelect: () => moving.start({ toId: occupancy.id })
							}
						]
					: []),
				...addBatchItems({
					looseCount: looseBatches.length,
					canMove,
					onNewBatch: () => setDialog('create'),
					onBringBatches: () => setDialog('bring')
				})
			]
		: [];

	const content = () => {
		if (move?.batch && destination) {
			return (
				<MapMoveConfirm
					key={move.batch.id}
					batch={move.batch}
					from={move.batch.fromId === null ? null : (occupancyById.get(move.batch.fromId) ?? null)}
					to={destination}
					onAnother={() => moving.chooseDestination(null)}
					onCancel={moving.cancel}
					onDone={() => {
						moving.cancel();
						onSelect(destination.id);
					}}
				/>
			);
		}

		if (move) {
			return (
				<MapMovePicker
					move={move}
					overview={overview}
					onBatch={moving.chooseBatch}
					onDestination={moving.chooseDestination}
					onCancel={moving.cancel}
				/>
			);
		}

		if (!paddock) return null;

		return (
			<PaddockMapSheet
				paddock={paddock}
				occupancy={occupancy}
				boundary={boundaries.find((b) => b.paddockId === paddock.id) ?? null}
				firstReady={sortPaddocks(overview.paddocks).find(isReadyToGraze)?.name ?? null}
				canEditArea={can(Permission.SETTINGS_LIVESTOCK_WRITE)}
				addItems={addItems}
				moreItems={moreItems}
				onMove={canMove ? (batch) => moving.start({ batch }) : null}
				onRotate={canMove && occupancy?.batches.length ? () => rotate(occupancy) : null}
				onOpenProfile={() => navigate(paddockProfilePath(paddock.id), { state: origin })}
				onClose={() => onSelect(null)}
			/>
		);
	};
	const panel = content();

	return (
		<>
			{panel && (
				<Paper
					ref={panelRef}
					component="aside"
					square
					elevation={0}
					aria-label={move ? 'Mover un lote' : 'Ficha del potrero'}
					sx={{
						display: 'flex',
						flexDirection: 'column',
						minHeight: 0,
						borderColor: 'divider',
						// Over the bottom of the map on a narrow screen, beside it otherwise.
						position: { xs: 'absolute', md: 'static' },
						zIndex: 3,
						scrollMarginBottom: 16,
						left: 0,
						right: 0,
						bottom: 0,
						height: { xs: '62%', md: 'auto' },
						width: { md: 440 },
						flexShrink: 0,
						borderTop: { xs: 1, md: 0 },
						borderLeft: { md: 1 }
					}}
				>
					{panel}
				</Paper>
			)}
			<PaddockBatchDialogs
				actions={actions}
				batches={ownBatches}
			/>
			{occupancy && (
				<CreateBatchDialog
					open={dialog === 'create'}
					onClose={() => setDialog(null)}
					paddock={occupancy}
				/>
			)}
			{occupancy && dialog === 'bring' && (
				<BringBatchesDialog
					paddock={occupancy}
					batches={looseBatches}
					onClose={() => setDialog(null)}
				/>
			)}
		</>
	);
}

import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Box, Drawer } from '@mui/material';
import { Permission } from '@/core/access/permissions';
import type { OccupancyOverview, PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { isReadyToGraze } from '@/core/paddocks/domain/rules/paddockMapRules';
import { useCan } from '@/features/access/useCan';
import { usePaddockBoundaries } from '@/features/paddocks/hooks/usePaddockBoundaries';
import { useOriginState } from '@/hooks/useBackUrl';
import CreateBatchDialog from '@/ui/batches/components/CreateBatchDialog';
import type { HerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import { paddockProfilePath } from '@/ui/ximon/ximonRoutes';
import BringBatchesDialog from '../bring/BringBatchesDialog';
import type { MovableBatch } from '../map/move/usePaddocksMapMove';
import PaddockMapSheet from '../map/view/PaddockMapSheet';
import { addBatchItems, releaseBullsItems, wholePaddockItems } from '../occupancy/paddockMenuItems';
import { sortPaddocks } from '../occupancy/sortPaddocks';
import { waterloggingItems } from '../waterlogging/waterloggingRequests';

interface PaddockDrawerProps {
	/** The chosen paddock; null keeps the drawer closed. */
	paddock: PaddockOccupancy | null;
	overview: OccupancyOverview;
	actions: HerdNavigatorActions;
	onClose: () => void;
}

/** The paddock sheet of the map, opened over the table. Without a map, a move is confirmed in its window. */
export default function PaddockDrawer({ paddock, overview, actions, onClose }: PaddockDrawerProps) {
	const navigate = useNavigate();
	const origin = useOriginState();
	const can = useCan();
	const canMove = can(Permission.HERD_BATCHES_WRITE);
	const { data: boundaryMap } = usePaddockBoundaries();
	const [dialog, setDialog] = useState<'create' | 'bring' | null>(null);
	// The last paddock stays drawn while the drawer slides out.
	const [shown, setShown] = useState(paddock);

	if (paddock && paddock !== shown) setShown(paddock);

	const looseBatches = [...overview.withoutPaddock, ...overview.emptyWithoutPaddock];

	const move = (batch: MovableBatch) => {
		const occupant = shown?.batches.find((b) => b.id === batch.id);

		if (!shown || !occupant) return;

		actions.move({
			id: batch.id,
			name: batch.name,
			currentPaddock: { id: shown.id, name: shown.name, kind: shown.kind, since: occupant.since }
		});
	};

	return (
		<>
			<Drawer
				anchor="right"
				open={paddock !== null}
				onClose={onClose}
				PaperProps={{
					role: 'dialog',
					'aria-label': `Ficha de ${shown?.name ?? 'potrero'}`,
					sx: {
						width: { xs: '100%', sm: 480 },
						borderRadius: 0,
						border: 'none',
						boxShadow: (theme) => theme.shadows[10],
						bgcolor: 'background.paper'
					}
				}}
			>
				{shown && (
					<Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
						<PaddockMapSheet
							paddock={shown}
							occupancy={shown}
							boundary={boundaryMap?.boundaries.find((b) => b.paddockId === shown.id) ?? null}
							firstReady={sortPaddocks(overview.paddocks).find(isReadyToGraze)?.name ?? null}
							canEditArea={can(Permission.SETTINGS_LIVESTOCK_WRITE)}
							moreItems={[
								...releaseBullsItems(shown, can(Permission.BREEDING_SERVICES_WRITE), () =>
									actions.releaseBulls(shown)
								),
								// «Rotar» has its own button.
								...wholePaddockItems({
									paddock: shown,
									canMove: false,
									canWeigh: can(Permission.HERD_WEIGHINGS_WRITE),
									onRotate: () => actions.rotate(shown),
									onWeigh: () => actions.weighPaddock(shown)
								}),
								...waterloggingItems(shown, canMove, actions.recordWater)
							]}
							addItems={addBatchItems({
								looseCount: looseBatches.length,
								canMove,
								onNewBatch: () => setDialog('create'),
								onBringBatches: () => setDialog('bring')
							})}
							onMove={canMove ? move : null}
							onRotate={canMove && shown.batches.length > 0 ? () => actions.rotate(shown) : null}
							onOpenProfile={() => navigate(paddockProfilePath(shown.id), { state: origin })}
							onClose={onClose}
						/>
					</Box>
				)}
			</Drawer>
			{shown && (
				<CreateBatchDialog
					open={dialog === 'create'}
					onClose={() => setDialog(null)}
					paddock={shown}
				/>
			)}
			{shown && dialog === 'bring' && (
				<BringBatchesDialog
					paddock={shown}
					batches={looseBatches}
					onClose={() => setDialog(null)}
				/>
			)}
		</>
	);
}

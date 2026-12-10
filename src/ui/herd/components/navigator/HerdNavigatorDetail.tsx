import { Box, Typography } from '@mui/material';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { OccupancyOverview } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import type { HerdNavigatorSelection } from '../../hooks/useHerdNavigatorSelection';
import type { HerdNavigatorActions } from '../../hooks/useHerdNavigatorActions';
import type { HerdCaravanDialogsState } from '../../hooks/useHerdCaravanDialogs';
import PaddockSheet from './paddock/PaddockSheet';
import BatchSheet from './batch/BatchSheet';

interface HerdNavigatorDetailProps {
	selection: HerdNavigatorSelection;
	occupancy: OccupancyOverview;
	batches: Batch[];
	activityOf: (batchId: number) => string | null;
	canMove: boolean;
	canStartService: boolean;
	actions: HerdNavigatorActions;
	caravanDialogs: HerdCaravanDialogsState;
	onSelectPaddock: (id: number) => void;
	onSelectBatch: (id: number) => void;
}

/** The right side: the chosen paddock or the chosen batch, never both. */
export function HerdNavigatorDetail({
	selection,
	occupancy,
	batches,
	activityOf,
	canMove,
	canStartService,
	actions,
	caravanDialogs,
	onSelectPaddock,
	onSelectBatch
}: HerdNavigatorDetailProps) {
	if (selection?.kind === 'paddock') {
		const paddock = occupancy.paddocks.find((p) => p.id === selection.id);

		if (paddock) {
			return (
				<PaddockSheet
					paddock={paddock}
					activityOf={activityOf}
					canMove={canMove}
					canStartService={canStartService}
					actions={actions}
					onOpenBatch={onSelectBatch}
				/>
			);
		}
	}

	if (selection?.kind === 'batch') {
		const batch = batches.find((b) => b.id === selection.id);

		if (batch) {
			return (
				<BatchSheet
					key={batch.id}
					batch={batch}
					paddock={occupancy.paddocks.find((p) => p.batches.some((b) => b.id === batch.id)) ?? null}
					canMove={canMove}
					actions={actions}
					onOpenPaddock={onSelectPaddock}
					caravanDialogs={caravanDialogs}
				/>
			);
		}
	}

	return (
		<Box sx={{ p: 6, textAlign: 'center' }}>
			<Typography sx={{ fontSize: '0.9rem', color: 'text.secondary' }}>
				Elegí un potrero o un lote de la lista.
			</Typography>
		</Box>
	);
}

export default HerdNavigatorDetail;

import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import HerdFigureGrid from '@/ui/herd/components/detail/summary/HerdFigureGrid';
import type { WaterloggingRequest } from '../waterlogging/WaterloggingDialogs';
import PaddockHeadsByBatch from './PaddockHeadsByBatch';
import PaddockProfileSheet from './PaddockProfileSheet';
import PaddockRecentMovements from './PaddockRecentMovements';
import { paddockFigures } from './paddockProfileModel';
import type { PaddockTab } from './PaddockProfileTabs';

interface PaddockSummaryTabProps {
	paddock: PaddockOccupancy;
	/** The novelties lines; null when there are none. */
	novelties: ReactNode;
	onWeigh: (() => void) | null;
	/** «Registrar uso»; null without permission. */
	onRegisterUse: (() => void) | null;
	onEditEnvironments: (() => void) | null;
	onRecordWater: ((request: WaterloggingRequest) => void) | null;
	onShowTab: (tab: PaddockTab) => void;
}

/** "Resumen", on the mould of the batch page: the side sheet and, beside it, figures and sections. */
export default function PaddockSummaryTab({
	paddock,
	novelties,
	onWeigh,
	onRegisterUse,
	onEditEnvironments,
	onRecordWater,
	onShowTab
}: PaddockSummaryTabProps) {
	return (
		<Box sx={{ flex: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'stretch', bgcolor: 'background.paper' }}>
			<PaddockProfileSheet
				paddock={paddock}
				onWeigh={onWeigh}
				onRegisterUse={onRegisterUse}
				onEditEnvironments={onEditEnvironments}
				onRecordWater={onRecordWater}
			/>
			<Box sx={{ flex: '999 1 560px', minWidth: 0, '& > * + *': { borderTop: 1, borderColor: 'divider' } }}>
				<HerdFigureGrid figures={paddockFigures(paddock)} />
				{novelties}
				<Box
					sx={{
						display: 'flex',
						flexWrap: 'wrap',
						borderBottom: 1,
						borderColor: 'divider',
						'& > *': { flex: '1 1 340px' },
						'& > * + *': {
							borderLeft: { md: 1 },
							borderTop: { xs: 1, md: 0 },
							borderColor: { xs: 'divider', md: 'divider' }
						}
					}}
				>
					{paddock.batches.length > 0 && (
						<PaddockHeadsByBatch
							batches={paddock.batches}
							onShowAll={() => onShowTab('batches')}
						/>
					)}
					<PaddockRecentMovements
						paddockId={paddock.id}
						onShowAll={() => onShowTab('movements')}
					/>
				</Box>
			</Box>
		</Box>
	);
}

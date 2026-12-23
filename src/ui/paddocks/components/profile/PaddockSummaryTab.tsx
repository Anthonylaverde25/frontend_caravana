import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import type { LooseBatch, PaddockOccupancy, PaddockOccupant } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import type { WaterloggingRequest } from '../waterlogging/WaterloggingDialogs';
import PaddockAdviceLine from './PaddockAdviceLine';
import PaddockCategoryWeightTable from './PaddockCategoryWeightTable';
import PaddockEmptyLine from './PaddockEmptyLine';
import PaddockFigures from './PaddockFigures';
import PaddockOccupants from './PaddockOccupants';
import type { PaddockAdvice } from './paddockProfileModel';
import PaddockProfileSheet from './PaddockProfileSheet';
import type { PaddockTab } from './PaddockProfileTabs';
import PaddockRecentMovements from './PaddockRecentMovements';
import PaddockWaterChart from './PaddockWaterChart';

interface PaddockSummaryTabProps {
	paddock: PaddockOccupancy;
	advice: PaddockAdvice | null;
	/** The alerts of the paddock. */
	novelties: ReactNode;
	loose: LooseBatch[];
	canWrite: boolean;
	canStartService: boolean;
	/** Each one null without permission. */
	onWeigh: (() => void) | null;
	onRotate: (() => void) | null;
	onMoveBatch: ((batch: PaddockOccupant) => void) | null;
	onBring: (() => void) | null;
	onRegisterUse: (() => void) | null;
	onEditEnvironments: (() => void) | null;
	onRecordWater: ((request: WaterloggingRequest) => void) | null;
	onOpenMap: () => void;
	onShowTab: (tab: PaddockTab) => void;
}

const pairSx = {
	display: 'flex',
	flexWrap: 'wrap',
	'& > *': { flex: '1 1 360px' },
	// Covers the line of the first one when they wrap, so each keeps only its own.
	'& > * + *': { boxShadow: (theme) => `-1px -1px 0 ${theme.palette.divider}` },
	overflow: 'hidden'
} as const;

/** "Resumen": the land on the side sheet; beside it, who is in or, in a free paddock, how it recovers. */
export default function PaddockSummaryTab(props: PaddockSummaryTabProps) {
	const { paddock, advice, novelties, loose, onShowTab } = props;
	const movements = (
		<PaddockRecentMovements
			paddockId={paddock.id}
			onShowAll={() => onShowTab('movements')}
		/>
	);

	return (
		// Reversed: when there is no room for both, the sheet goes below what changes by the day.
		<Box sx={{ flex: 1, display: 'flex', flexWrap: 'wrap-reverse', bgcolor: 'background.paper' }}>
			<PaddockProfileSheet
				paddock={paddock}
				onRegisterUse={props.onRegisterUse}
				onEditEnvironments={props.onEditEnvironments}
				onRecordWater={props.onRecordWater}
				onOpenMap={props.onOpenMap}
			/>
			<Box
				sx={{
					flex: '999 1 560px',
					minWidth: 0,
					borderLeft: { md: 1 },
					borderColor: { md: 'divider' },
					'& > * + *': { borderTop: 1, borderColor: 'divider' }
				}}
			>
				<PaddockFigures
					paddock={paddock}
					canWrite={props.canWrite}
					onWeigh={props.onWeigh}
					onRecordWater={props.onRecordWater}
				/>
				{advice && (
					<PaddockAdviceLine
						advice={advice}
						onRotate={props.onRotate}
					/>
				)}
				{novelties}
				{paddock.isOccupied ? (
					<>
						<PaddockOccupants
							paddock={paddock}
							canStartService={props.canStartService}
							onMove={props.onMoveBatch}
							onShowAll={() => onShowTab('batches')}
						/>
						<Box sx={pairSx}>
							{paddock.categoryWeights.length > 0 && <PaddockCategoryWeightTable paddock={paddock} />}
							{movements}
						</Box>
					</>
				) : (
					<>
						<PaddockEmptyLine
							paddock={paddock}
							loose={loose}
							onBring={props.onBring}
						/>
						{paddock.kind === 'PASTURE' && (
							<PaddockWaterChart
								paddock={paddock}
								onShowHistory={() => onShowTab('land')}
							/>
						)}
						{paddock.daysResting !== null && movements}
					</>
				)}
			</Box>
		</Box>
	);
}

import type { ReactNode } from 'react';
import { Box, Button } from '@mui/material';
import type { LooseBatch, PaddockOccupancy, PaddockOccupant } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import PaddockAdviceLine from './PaddockAdviceLine';
import PaddockCategoryWeightTable from './PaddockCategoryWeightTable';
import PaddockEmptyLine from './PaddockEmptyLine';
import PaddockOccupancyTimeline from './PaddockOccupancyTimeline';
import PaddockOccupants from './PaddockOccupants';
import type { PaddockAdvice } from './paddockProfileModel';
import PaddockProfileSheet from './PaddockProfileSheet';
import type { PaddockTab } from './PaddockProfileTabs';
import PaddockRecentMovements from './PaddockRecentMovements';
import PaddockWaterChart from './PaddockWaterChart';
import ProfileSplit from './ProfileSplit';
import { quietButtonSx } from './quietButtonSx';
import { summaryCards } from './todayCards';
import TodaySection from './TodaySection';

interface PaddockSummaryTabProps {
	paddock: PaddockOccupancy;
	advice: PaddockAdvice | null;
	/** The alerts of the paddock. */
	novelties: ReactNode;
	loose: LooseBatch[];
	canStartService: boolean;
	/** Each one null without permission. */
	onWeigh: (() => void) | null;
	onMoveBatch: ((batch: PaddockOccupant) => void) | null;
	onBring: (() => void) | null;
	onRegisterUse: (() => void) | null;
	onEditEnvironments: (() => void) | null;
	onOpenMap: () => void;
	onShowTab: (tab: PaddockTab) => void;
}

/** "Resumen": how it is today; who is in or, in a free paddock, how its land goes; how it was used; what moved. */
export default function PaddockSummaryTab(props: PaddockSummaryTabProps) {
	const { paddock, advice, novelties, loose, onWeigh, onShowTab } = props;
	const timeline = <PaddockOccupancyTimeline paddockId={paddock.id} />;
	const land = (
		<PaddockProfileSheet
			paddock={paddock}
			onRegisterUse={props.onRegisterUse}
			onEditEnvironments={props.onEditEnvironments}
			onOpenMap={props.onOpenMap}
		/>
	);

	return (
		<Box sx={{ '& > * + *': { borderTop: 1, borderColor: 'divider' } }}>
			<TodaySection
				cards={summaryCards(paddock)}
				action={
					onWeigh && (
						<Button
							variant="outlined"
							color="inherit"
							onClick={onWeigh}
							sx={quietButtonSx}
						>
							Pesar potrero
						</Button>
					)
				}
			>
				{advice && <PaddockAdviceLine advice={advice} />}
			</TodaySection>
			{novelties}
			{paddock.isOccupied ? (
				<ProfileSplit
					main={
						<PaddockOccupants
							paddock={paddock}
							canStartService={props.canStartService}
							onMove={props.onMoveBatch}
							onShowAll={() => onShowTab('batches')}
						/>
					}
					side={land}
				/>
			) : (
				<ProfileSplit
					main={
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
						</>
					}
					side={land}
				/>
			)}
			{paddock.categoryWeights.length > 0 ? (
				<ProfileSplit
					main={timeline}
					side={<PaddockCategoryWeightTable paddock={paddock} />}
				/>
			) : (
				timeline
			)}
			<PaddockRecentMovements
				paddockId={paddock.id}
				onShowAll={() => onShowTab('movements')}
			/>
		</Box>
	);
}

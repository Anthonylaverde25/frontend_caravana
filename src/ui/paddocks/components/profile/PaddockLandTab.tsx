import { Box, Typography } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { environmentBreakdown } from '@/core/paddocks/domain/rules/paddockEnvironmentRules';
import LandProfile from '../map/view/LandProfile';
import type { WaterloggingRequest } from '../waterlogging/WaterloggingDialogs';
import PaddockLandRecords from './PaddockLandRecords';
import PaddockUseHistory from './PaddockUseHistory';
import PaddockWaterChart from './PaddockWaterChart';
import PaddockWaterPast from './PaddockWaterPast';
import ProfileSection from './ProfileSection';
import ProfileSplit from './ProfileSplit';
import RecordLandMenu from './RecordLandMenu';
import TextAction from './TextAction';
import { landCards } from './todayCards';
import TodaySection from './TodaySection';

interface PaddockLandTabProps {
	paddock: PaddockOccupancy;
	canWrite: boolean;
	onRegisterUse: () => void;
	onEditEnvironments: () => void;
	onRecordWater: (request: WaterloggingRequest) => void;
}

/** "Suelo y agua": how it is today, what it was used for, how the water moved, the land and every water record. */
export default function PaddockLandTab(props: PaddockLandTabProps) {
	const { paddock, canWrite, onRegisterUse, onEditEnvironments, onRecordWater } = props;
	const land = environmentBreakdown(paddock);

	return (
		<Box sx={{ '& > * + *': { borderTop: 1, borderColor: 'divider' } }}>
			<TodaySection
				cards={landCards(paddock)}
				action={
					canWrite && (
						<RecordLandMenu
							paddock={paddock}
							onRegisterUse={onRegisterUse}
							onEditEnvironments={onEditEnvironments}
							onRecordWater={onRecordWater}
						/>
					)
				}
			/>
			<PaddockUseHistory
				paddock={paddock}
				canWrite={canWrite}
			/>
			<ProfileSplit
				main={<PaddockWaterChart paddock={paddock} />}
				side={
					<>
						<ProfileSection
							title="Ambiente"
							actions={
								canWrite && (
									<TextAction onClick={onEditEnvironments}>
										{land.length > 0 ? 'Editar' : 'Cargar'}
									</TextAction>
								)
							}
						>
							{land.length > 0 ? (
								<LandProfile parts={land} />
							) : (
								<Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
									Sin cargar: si es loma, media loma o bajo.
								</Typography>
							)}
						</ProfileSection>
						<PaddockWaterPast paddock={paddock} />
					</>
				}
			/>
			<PaddockLandRecords
				paddock={paddock}
				canWrite={canWrite}
				onRecordWater={onRecordWater}
			/>
		</Box>
	);
}

import { Box } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { environmentBreakdown } from '@/core/paddocks/domain/rules/paddockEnvironmentRules';
import LandProfile from '../map/view/LandProfile';
import type { WaterloggingRequest } from '../waterlogging/WaterloggingDialogs';
import PaddockDepthSection from './PaddockDepthSection';
import PaddockLandSection, { LandEmpty } from './PaddockLandSection';
import PaddockLandUseSection from './PaddockLandUseSection';
import PaddockSalinitySection from './PaddockSalinitySection';
import PaddockWaterloggingSection from './PaddockWaterloggingSection';
import TextAction from './TextAction';

interface PaddockLandTabProps {
	paddock: PaddockOccupancy;
	canWrite: boolean;
	onRegisterUse: () => void;
	onEditEnvironments: () => void;
	onRecordWater: (request: WaterloggingRequest) => void;
}

/** "Suelo y agua": what the paddock was used for, its kinds of land, and the water over and under it. */
export default function PaddockLandTab(props: PaddockLandTabProps) {
	const { paddock, canWrite, onRegisterUse, onEditEnvironments, onRecordWater } = props;
	const land = environmentBreakdown(paddock);

	return (
		<Box sx={{ '& > * + *': { borderTop: 1, borderColor: 'divider' } }}>
			<PaddockLandUseSection
				paddock={paddock}
				canWrite={canWrite}
				onRegister={onRegisterUse}
			/>
			<PaddockLandSection
				title="Ambiente"
				actions={
					canWrite && (
						<TextAction onClick={onEditEnvironments}>
							{land.length > 0 ? 'Editar ambiente' : 'Cargar ambiente'}
						</TextAction>
					)
				}
			>
				{land.length > 0 ? (
					<Box sx={{ maxWidth: 520 }}>
						<LandProfile parts={land} />
					</Box>
				) : (
					<LandEmpty>Sin ambiente cargado.</LandEmpty>
				)}
			</PaddockLandSection>
			<PaddockWaterloggingSection
				paddock={paddock}
				canWrite={canWrite}
				onRequest={onRecordWater}
			/>
			<PaddockDepthSection
				paddock={paddock}
				canWrite={canWrite}
			/>
			<PaddockSalinitySection
				paddock={paddock}
				canWrite={canWrite}
			/>
		</Box>
	);
}

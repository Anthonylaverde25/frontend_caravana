import { Stack } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { restProgressLabel } from '@/core/paddocks/domain/rules/paddockMapRules';
import { daysLabel } from '@/core/paddocks/domain/rules/paddockRules';
import PaddockMapTags, { MapTag } from './PaddockMapTags';

/** State of the paddock today: occupied or resting, its service and its open alerts. */
export default function PaddockMapCardState({ paddock }: { paddock: PaddockOccupancy }) {
	const days = paddock.daysOccupied ?? 0;

	return (
		<Stack
			direction="row"
			flexWrap="wrap"
			useFlexGap
			spacing={0.75}
		>
			{paddock.isOccupied ? (
				<MapTag
					tone="occupied"
					label={days === 0 ? 'Ocupado desde hoy' : `Ocupado hace ${daysLabel(days)}`}
				/>
			) : (
				<MapTag
					tone="resting"
					label={restProgressLabel(paddock)}
				/>
			)}
			<PaddockMapTags paddock={paddock} />
		</Stack>
	);
}

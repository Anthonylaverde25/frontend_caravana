import { Box, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { waterArea, waterLabel, waterSince } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import { WATER_COLOR, WATER_COLOR_DARK } from './waterColor';

interface WaterMarkProps {
	paddock: Pick<PaddockOccupancy, 'waterlogging' | 'areaHa'>;
	fontSize?: string;
}

/** The drop and «Anegado», with its hectares and since when on hover; nothing in a dry paddock. */
export default function WaterMark({ paddock, fontSize = '0.8rem' }: WaterMarkProps) {
	const water = paddock.waterlogging;

	if (!water) return null;

	return (
		<Tooltip title={[waterSince(water), waterArea(water, paddock.areaHa)].filter(Boolean).join('. ')}>
			<Box
				component="span"
				sx={(theme) => ({
					display: 'inline-flex',
					alignItems: 'center',
					gap: 0.4,
					fontSize,
					fontWeight: 600,
					lineHeight: 1.3,
					whiteSpace: 'nowrap',
					verticalAlign: 'middle',
					color: theme.palette.mode === 'dark' ? WATER_COLOR_DARK : WATER_COLOR
				})}
			>
				<FuseSvgIcon
					size={13}
					color="inherit"
				>
					lucide:droplets
				</FuseSvgIcon>
				{waterLabel(water)}
			</Box>
		</Tooltip>
	);
}

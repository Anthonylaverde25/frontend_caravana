import { Box } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { WATER_COLOR, WATER_COLOR_DARK } from '../../waterlogging/waterColor';

/** The drop of a waterlogged paddock in its label; over the dark background of the selected one, lighter. */
export default function PillWaterDrop({ label, selected }: { label: string; selected: boolean }) {
	return (
		<Box
			component="span"
			role="img"
			aria-label={label}
			title={label}
			sx={{ display: 'inline-flex', color: selected ? WATER_COLOR_DARK : WATER_COLOR }}
		>
			<FuseSvgIcon
				size={18}
				color="inherit"
			>
				lucide:droplets
			</FuseSvgIcon>
		</Box>
	);
}

import { Paper, ToggleButton, ToggleButtonGroup } from '@mui/material';
import type { PaddockMapLayer } from './paddockPaint';

interface MapLayerSwitchProps {
	value: PaddockMapLayer;
	onChange: (layer: PaddockMapLayer) => void;
}

const buttonSx = {
	textTransform: 'none',
	px: 1.75,
	py: 0.9,
	fontSize: '0.8rem',
	fontWeight: 600,
	lineHeight: 1.3,
	border: 0,
	'&.Mui-selected, &.Mui-selected:hover': { bgcolor: '#0F172A', color: '#FFFFFF' }
} as const;

/** What the color of the paddocks tells. */
export default function MapLayerSwitch({ value, onChange }: MapLayerSwitchProps) {
	return (
		<Paper
			elevation={1}
			sx={{ position: 'absolute', top: 12, left: 12, zIndex: 2, borderRadius: '8px', overflow: 'hidden' }}
		>
			<ToggleButtonGroup
				size="small"
				exclusive
				value={value}
				aria-label="Qué muestra el color"
				onChange={(_, next: PaddockMapLayer | null) => next && onChange(next)}
			>
				<ToggleButton
					value="occupancy"
					sx={buttonSx}
				>
					Ocupación y descanso
				</ToggleButton>
				<ToggleButton
					value="load"
					sx={buttonSx}
				>
					Carga
				</ToggleButton>
			</ToggleButtonGroup>
		</Paper>
	);
}

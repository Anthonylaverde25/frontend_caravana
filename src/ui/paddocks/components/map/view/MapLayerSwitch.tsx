import { Paper, ToggleButton, ToggleButtonGroup } from '@mui/material';
import type { PaddockMapLayer } from './paddockPaint';

interface MapLayerSwitchProps {
	value: PaddockMapLayer;
	onChange: (layer: PaddockMapLayer) => void;
	/** In a row of controls instead of floating over the map. */
	inline?: boolean;
	/** Also by land use; off where the state shown does not know it. */
	withUse?: boolean;
}

const buttonSx = {
	textTransform: 'none',
	px: 1.75,
	py: 0.95,
	fontSize: 'support',
	fontWeight: 600,
	lineHeight: 1.3,
	border: 0,
	'&.Mui-selected, &.Mui-selected:hover': { bgcolor: '#0F172A', color: '#FFFFFF' }
} as const;

/** What the color of the paddocks tells. */
export default function MapLayerSwitch({ value, onChange, inline = false, withUse = false }: MapLayerSwitchProps) {
	return (
		<Paper
			elevation={inline ? 0 : 1}
			sx={{
				borderRadius: '8px',
				overflow: 'hidden',
				...(inline ? { bgcolor: 'action.hover' } : { position: 'absolute', top: 12, left: 12, zIndex: 2 })
			}}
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
					Descanso
				</ToggleButton>
				<ToggleButton
					value="load"
					sx={buttonSx}
				>
					Carga
				</ToggleButton>
				{withUse && (
					<ToggleButton
						value="use"
						sx={buttonSx}
					>
						Uso
					</ToggleButton>
				)}
			</ToggleButtonGroup>
		</Paper>
	);
}

import { alpha, useTheme } from '@mui/material/styles';
import { WATER_COLOR, WATER_COLOR_DARK } from '../waterlogging/waterColor';

/** The colours of the drawing, for the light and the dark sheet. */
export function useWaterColors() {
	const dark = useTheme().palette.mode === 'dark';
	const water = dark ? WATER_COLOR_DARK : WATER_COLOR;

	return {
		water,
		table: dark ? alpha(water, 0.22) : '#CFE2F5',
		soil: dark ? alpha('#C9A36A', 0.1) : '#F6F1E7',
		ground: dark ? '#B39A66' : '#7A6A45',
		currentUse: dark ? alpha('#7FA98A', 0.3) : '#DCE9DF'
	};
}

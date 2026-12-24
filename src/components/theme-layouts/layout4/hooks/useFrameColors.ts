import { useMemo } from 'react';
import { useTheme } from '@mui/material/styles';
import { paletteShades } from '@/configs/theme/buildAppTheme';
import { useContrastTheme } from '@/contexts/ContrastThemeContext';

export interface FrameColors {
	background: string;
	/** Main text: the name of the module. */
	ink: string;
	/** Icons and quiet text. */
	soft: string;
	line: string;
	/** Background of the search field. */
	field: string;
	hover: string;
}

/** The colours of the header and the rail: the grey of the palette, or the coloured frame when chosen. */
export default function useFrameColors(): FrameColors {
	const { mode } = useTheme().palette;
	const { settings } = useContrastTheme();

	return useMemo(() => {
		if (settings.enabled) {
			return {
				background: settings.headerBg,
				ink: settings.headerText,
				soft: settings.headerText,
				line: 'rgba(255, 255, 255, 0.28)',
				field: 'rgba(255, 255, 255, 0.08)',
				hover: 'rgba(255, 255, 255, 0.12)'
			};
		}

		const shades = paletteShades(settings.palette, mode, settings.highContrast);

		return {
			background: shades.frame,
			ink: shades.text,
			soft: shades.textSoft,
			line: shades.line,
			field: shades.sheet,
			hover: mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(17, 24, 39, 0.06)'
		};
	}, [settings, mode]);
}

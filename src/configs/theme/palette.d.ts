import '@mui/material/styles';
import '@mui/material/Button';
import type { TonePalette } from './statusTones';

declare module '@mui/material/styles' {
	interface Palette {
		/** Status tones: `bgcolor: 'tone.done.soft'`, `color: 'tone.done.main'`. */
		tone: TonePalette;
	}
	interface PaletteOptions {
		tone?: TonePalette;
	}
	interface PaletteColor {
		/** Background of a selected or soft action: `bgcolor: 'primary.soft'`. */
		soft?: string;
	}
	interface SimplePaletteColorOptions {
		soft?: string;
	}
}

declare module '@mui/material/Button' {
	interface ButtonPropsVariantOverrides {
		/** The action colour over its soft background: the action of a row. */
		soft: true;
	}
}

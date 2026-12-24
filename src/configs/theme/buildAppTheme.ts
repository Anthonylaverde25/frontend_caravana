import type { FuseThemeType } from '@fuse/core/FuseSettings/FuseSettings';
import {
	ACTION_PALETTES,
	type ActionPaletteId,
	DEFAULT_ACTION_PALETTE,
	HIGH_CONTRAST_SHADES,
	type PaletteShades
} from './actionPalettes';
import { type ThemeMode, tonePalette } from './statusTones';

const NEUTRALS = {
	light: {
		grey: {
			50: '#F9FAFB',
			100: '#F3F4F6',
			200: '#E5E7EB',
			300: '#D1D5DB',
			400: '#9CA3AF',
			500: '#6B7280',
			600: '#4B5563',
			700: '#374151',
			800: '#272F3C',
			900: '#1F232B',
			A100: '#F3F4F6',
			A200: '#E5E7EB',
			A400: '#6B7280',
			A700: '#374151'
		},
		success: { main: '#22C55E', light: '#4ADE80', dark: '#15803D', contrastText: '#1F232B' },
		info: { main: '#3B82F6', light: '#60A5FA', dark: '#1D4ED8', contrastText: '#FFFFFF' },
		warning: { main: '#F59E0B', light: '#FBBF24', dark: '#B45309', contrastText: '#1F232B' },
		error: { main: '#EF4444', light: '#F87171', dark: '#B91C1C', contrastText: '#FFFFFF' }
	},
	dark: {
		grey: {
			50: '#101214',
			100: '#16181D',
			200: '#1E2026',
			300: '#25282F',
			400: '#2D3139',
			500: '#6B7280',
			600: '#8A8F99',
			700: '#A5ABB5',
			800: '#CDD1D9',
			900: '#E5E7EB',
			A100: '#16181D',
			A200: '#1E2026',
			A400: '#2D3139',
			A700: '#6B7280'
		},
		success: { main: '#22C55E', light: '#4ADE80', dark: '#15803D', contrastText: '#0F1115' },
		info: { main: '#3B82F6', light: '#60A5FA', dark: '#1D4ED8', contrastText: '#FFFFFF' },
		warning: { main: '#F59E0B', light: '#FBBF24', dark: '#B45309', contrastText: '#0F1115' },
		error: { main: '#EF4444', light: '#F87171', dark: '#B91C1C', contrastText: '#FFFFFF' }
	}
} as const;

const FILL_LIGHT = '#EDF1F2';

const ACTION_STATES = {
	light: (shades: PaletteShades) => ({
		active: shades.textSoft,
		// Also the fill of inputs and group rows: lighter than the lines, which have to show over it.
		hover: FILL_LIGHT,
		selected: '#D1D5DB',
		disabled: '#BFC4CC',
		disabledBackground: shades.band,
		focus: '#D1D5DB'
	}),
	dark: () => ({
		active: '#CDD1D9',
		hover: 'rgba(255,255,255,0.08)',
		selected: 'rgba(255,255,255,0.16)',
		disabled: 'rgba(255,255,255,0.3)',
		disabledBackground: 'rgba(255,255,255,0.12)',
		focus: 'rgba(255,255,255,0.12)'
	})
};

export interface AppThemeOptions {
	palette?: ActionPaletteId;
	mode?: ThemeMode;
	/** `frame`: toolbar and navbar, which share a background around the content sheet. */
	surface?: 'content' | 'frame';
	highContrast?: boolean;
}

export function paletteShades(palette: ActionPaletteId, mode: ThemeMode, highContrast = false): PaletteShades {
	return { ...ACTION_PALETTES[palette][mode], ...(highContrast && HIGH_CONTRAST_SHADES[mode]) };
}

/** The MUI palette of the app: one action colour, the status tones and the surfaces of the mode. */
export function buildAppTheme({
	palette = DEFAULT_ACTION_PALETTE,
	mode = 'light',
	surface = 'content',
	highContrast = false
}: AppThemeOptions = {}): FuseThemeType {
	const shades = paletteShades(palette, mode, highContrast);
	const action = {
		main: shades.action,
		light: shades.actionHover,
		dark: shades.actionHover,
		contrastText: shades.onAction,
		soft: shades.actionSoft
	};
	const onFrame = surface === 'frame' || mode === 'dark';

	return {
		palette: {
			mode,
			...NEUTRALS[mode],
			primary: action,
			// Every form control defaults to `secondary`: the same colour keeps focus and selection in the palette.
			secondary: { ...action },
			tone: tonePalette(mode),
			text: { primary: shades.text, secondary: shades.textSoft, disabled: shades.textOff },
			background: { default: onFrame ? shades.frame : shades.band, paper: shades.sheet },
			divider: shades.line,
			action: ACTION_STATES[mode](shades)
		}
	};
}

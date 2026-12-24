/** The colours of one palette in one mode. */
export interface PaletteShades {
	/** The action colour: buttons, tabs, links, selection and focus. */
	action: string;
	actionHover: string;
	/** Background of a selected or soft action. */
	actionSoft: string;
	/** Text over `action`. */
	onAction: string;
	/** Toolbar and navbar, around the content sheet. */
	frame: string;
	/** The content sheet. */
	sheet: string;
	/** Table headers and quiet bands over the sheet. */
	band: string;
	text: string;
	textSoft: string;
	/** Text of something off or empty. */
	textOff: string;
	line: string;
	/** Border of a control that has to be seen. */
	control: string;
}

export interface FrameColor {
	background: string;
	text: string;
}

export interface ActionPalette {
	label: string;
	description: string;
	light: PaletteShades;
	dark: PaletteShades;
	/** The coloured frame a member can choose instead of the neutral one. */
	deepFrame: FrameColor;
}

/** One action colour per palette. In dark the action is light and carries dark text. */
export const ACTION_PALETTES = {
	petroleo: {
		label: 'Petróleo',
		description: 'El color base de la aplicación',
		light: {
			action: '#0F6674',
			actionHover: '#0B535F',
			actionSoft: '#E5F1F3',
			onAction: '#FFFFFF',
			frame: '#F1F4F5',
			sheet: '#FFFFFF',
			band: '#F7F9FA',
			text: '#1B2529',
			textSoft: '#55636A',
			textOff: '#8A93A0',
			line: '#E1E6E8',
			control: '#84929A'
		},
		dark: {
			action: '#6CC5D3',
			actionHover: '#8FD5E0',
			actionSoft: '#17343A',
			onAction: '#0C1416',
			frame: '#0D1315',
			sheet: '#161D20',
			band: '#1C2427',
			text: '#E3E9EB',
			textSoft: '#A1ADB2',
			textOff: '#7C838E',
			line: '#293338',
			control: '#6A7981'
		},
		deepFrame: { background: '#0B3A43', text: '#E5F1F3' }
	},
	tinta: {
		label: 'Tinta',
		description: 'Negro sobre blanco, sin color de marca',
		light: {
			action: '#1F232B',
			actionHover: '#3A404C',
			actionSoft: '#ECEEF1',
			onAction: '#FFFFFF',
			frame: '#F4F4F5',
			sheet: '#FFFFFF',
			band: '#F9F9FA',
			text: '#1F232B',
			textSoft: '#5B6472',
			textOff: '#8A93A0',
			line: '#E5E7EB',
			control: '#8A93A0'
		},
		dark: {
			action: '#F1F3F5',
			actionHover: '#FFFFFF',
			actionSoft: '#30343B',
			onAction: '#15171B',
			frame: '#0F1012',
			sheet: '#191B1F',
			band: '#1F2226',
			text: '#E8EAED',
			textSoft: '#A8ADB6',
			textOff: '#7C838E',
			line: '#2D3036',
			control: '#70767F'
		},
		deepFrame: { background: '#1F232B', text: '#ECEEF1' }
	},
	indigo: {
		label: 'Índigo',
		description: 'Azul violáceo, más vivo que el petróleo',
		light: {
			action: '#4A48C4',
			actionHover: '#3B39A8',
			actionSoft: '#EDEDFB',
			onAction: '#FFFFFF',
			frame: '#F4F4F8',
			sheet: '#FFFFFF',
			band: '#F9F9FC',
			text: '#20212E',
			textSoft: '#5C5E72',
			textOff: '#8A93A0',
			line: '#E5E5EE',
			control: '#8C8EA3'
		},
		dark: {
			action: '#A9AAF5',
			actionHover: '#C2C3F9',
			actionSoft: '#2A2A4D',
			onAction: '#12121F',
			frame: '#0F0F16',
			sheet: '#181922',
			band: '#1E1F2A',
			text: '#E7E7EF',
			textSoft: '#A9AABB',
			textOff: '#7C838E',
			line: '#2D2E3B',
			control: '#717389'
		},
		deepFrame: { background: '#26255C', text: '#EDEDFB' }
	}
} as const satisfies Record<string, ActionPalette>;

export type ActionPaletteId = keyof typeof ACTION_PALETTES;

export const ACTION_PALETTE_IDS = Object.keys(ACTION_PALETTES) as ActionPaletteId[];

export const DEFAULT_ACTION_PALETTE: ActionPaletteId = 'petroleo';

/** Under the sun: pure black or white for text and lines that are easy to see. */
export const HIGH_CONTRAST_SHADES: Record<'light' | 'dark', Partial<PaletteShades>> = {
	light: { text: '#000000', textSoft: '#2B3338', textOff: '#5B666D', line: '#8B979E', control: '#4A555B', band: '#EEF1F2' },
	dark: {
		frame: '#000000',
		sheet: '#0A0D0E',
		text: '#FFFFFF',
		textSoft: '#D5DCDF',
		textOff: '#A1ADB2',
		line: '#5E6B72',
		control: '#A1ADB2'
	}
};

export const HIGH_CONTRAST_FRAME: FrameColor = { background: '#000000', text: '#FFFFFF' };

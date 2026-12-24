export type ThemeMode = 'light' | 'dark';

/** Text or dot (`main`) over its soft background (`soft`). */
export interface ToneColor {
	main: string;
	soft: string;
}

/**
 * What a status means, the same in every palette. A module maps its statuses to a tone and never
 * names a colour; the tone always goes with the text of the status.
 */
export const STATUS_TONES = {
	/** Not started, or cancelled. */
	neutral: { light: { main: '#4B5563', soft: '#F1F3F5' }, dark: { main: '#B4BAC4', soft: '#2A2E35' } },
	/** Under way. */
	progress: { light: { main: '#0B66CC', soft: '#EAF2FC' }, dark: { main: '#7DB5F5', soft: '#1B2C40' } },
	/** Something is missing. */
	attention: { light: { main: '#9A4A06', soft: '#FFF4E0' }, dark: { main: '#F2B35A', soft: '#3A2A12' } },
	/** Ready. */
	done: { light: { main: '#15803D', soft: '#E9F7EE' }, dark: { main: '#5FD08A', soft: '#173324' } },
	/** Overdue or rejected. */
	danger: { light: { main: '#B91C1C', soft: '#FDECEC' }, dark: { main: '#F58B8B', soft: '#3D1D1F' } }
} as const satisfies Record<string, Record<ThemeMode, ToneColor>>;

export type StatusTone = keyof typeof STATUS_TONES;

export type TonePalette = Record<StatusTone, ToneColor>;

export const tonePalette = (mode: ThemeMode): TonePalette =>
	Object.fromEntries(Object.entries(STATUS_TONES).map(([tone, modes]) => [tone, modes[mode]])) as TonePalette;

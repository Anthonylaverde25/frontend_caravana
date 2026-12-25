import { STATUS_TONES, type StatusTone as ThemeStatusTone } from '@/configs/theme/statusTones';

/**
 * Data-visualization palette for the dashboard.
 * Surfaces, text and status come from the MUI theme; these tokens only color data marks.
 */
export const DASHBOARD_COLORS = {
	accent: '#15803D',
	accentMid: '#34A867',
	accentLight: '#BBF7D0',
	band: '#DCFCE7',
	track: '#E8ECEF',
	neutral: '#CBD5E1',
	neutralDark: '#475569',
	ochre: '#D97706',
	ochreLine: '#B45309',
	danger: '#DC2626',
	info: '#2563EB',
	ink: '#0F172A'
} as const;

export type StatusTone = 'ok' | 'warn' | 'bad' | 'info' | 'neutral';

interface ToneColors {
	fg: string;
	bg: string;
}

/** The dashboard's short names over the status tones of the theme. */
const THEME_TONES: Record<StatusTone, ThemeStatusTone> = {
	ok: 'done',
	warn: 'attention',
	bad: 'danger',
	info: 'progress',
	neutral: 'neutral'
};

export function toneColors(tone: StatusTone, isDark: boolean): ToneColors {
	const { main, soft } = STATUS_TONES[THEME_TONES[tone]][isDark ? 'dark' : 'light'];

	return { fg: main, bg: soft };
}

/** Text color for a delta: green means favorable, not "went up". */
export function deltaColor(favorable: boolean | null, isDark: boolean): string {
	if (favorable === null) return toneColors('neutral', isDark).fg;

	return toneColors(favorable ? 'ok' : 'bad', isDark).fg;
}

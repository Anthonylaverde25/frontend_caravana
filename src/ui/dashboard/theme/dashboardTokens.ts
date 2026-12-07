/**
 * Data-visualization palette for the dashboard.
 * Surfaces and text come from the MUI theme; these tokens only color data marks and status.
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

export const DASHBOARD_SURFACE = {
	canvasLight: '#F1F4F6',
	canvasDark: '#0F1419',
	cardBorderLight: '#D8E0E8',
	cardBorderDark: 'rgba(255, 255, 255, 0.10)',
	headerBgLight: '#F8FAFC',
	headerBgDark: 'rgba(255, 255, 255, 0.025)',
	cardShadowLight: '0 1px 2px rgba(15, 23, 42, 0.05)',
	cardShadowDark: '0 1px 3px rgba(0, 0, 0, 0.35)'
} as const;

export type StatusTone = 'ok' | 'warn' | 'bad' | 'info' | 'neutral';

interface ToneColors {
	fg: string;
	bg: string;
}

const LIGHT_TONES: Record<StatusTone, ToneColors> = {
	ok: { fg: '#15803D', bg: '#DCFCE7' },
	warn: { fg: '#B45309', bg: '#FEF3C7' },
	bad: { fg: '#B91C1C', bg: '#FEE2E2' },
	info: { fg: '#1D4ED8', bg: '#DBEAFE' },
	neutral: { fg: '#475569', bg: '#F1F5F9' }
};

const DARK_TONES: Record<StatusTone, ToneColors> = {
	ok: { fg: '#86EFAC', bg: 'rgba(21, 128, 61, 0.22)' },
	warn: { fg: '#FCD34D', bg: 'rgba(217, 119, 6, 0.22)' },
	bad: { fg: '#FCA5A5', bg: 'rgba(220, 38, 38, 0.22)' },
	info: { fg: '#93C5FD', bg: 'rgba(37, 99, 235, 0.22)' },
	neutral: { fg: '#CBD5E1', bg: 'rgba(148, 163, 184, 0.16)' }
};

export function toneColors(tone: StatusTone, isDark: boolean): ToneColors {
	return (isDark ? DARK_TONES : LIGHT_TONES)[tone];
}

/** Text color for a delta: green means favorable, not "went up". */
export function deltaColor(favorable: boolean | null, isDark: boolean): string {
	if (favorable === null) return isDark ? '#C9CCC7' : '#4A504C';

	return toneColors(favorable ? 'ok' : 'bad', isDark).fg;
}

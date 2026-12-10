import { Theme } from '@mui/material/styles';

export type AccountingTone = 'inbound' | 'outbound' | 'adjustment' | 'neutral' | 'closing';

export interface ToneTokens {
	accent: string;
	surface: string;
	badgeBg: string;
	border: string;
}

/**
 * Refined institutional accounting palette (muted forest, deep burgundy, steel slate)
 * replacing bright default traffic-light colors across the accounting summary.
 */
export function getAccountingPalette(theme: Theme): Record<AccountingTone, ToneTokens> {
	const dark = theme.palette.mode === 'dark';

	return {
		inbound: {
			accent: dark ? '#6BBF8E' : '#1E5631',
			surface: dark ? 'rgba(107, 191, 142, 0.08)' : '#F3F7F4',
			badgeBg: dark ? 'rgba(107, 191, 142, 0.16)' : 'rgba(30, 86, 49, 0.10)',
			border: dark ? 'rgba(107, 191, 142, 0.28)' : 'rgba(30, 86, 49, 0.24)'
		},
		outbound: {
			accent: dark ? '#E08E8E' : '#8B2E2E',
			surface: dark ? 'rgba(224, 142, 142, 0.08)' : '#FAF4F4',
			badgeBg: dark ? 'rgba(224, 142, 142, 0.16)' : 'rgba(139, 46, 46, 0.10)',
			border: dark ? 'rgba(224, 142, 142, 0.28)' : 'rgba(139, 46, 46, 0.24)'
		},
		adjustment: {
			accent: dark ? '#8EB4DC' : '#2C4A6E',
			surface: dark ? 'rgba(142, 180, 220, 0.08)' : '#F3F6FA',
			badgeBg: dark ? 'rgba(142, 180, 220, 0.16)' : 'rgba(44, 74, 110, 0.10)',
			border: dark ? 'rgba(142, 180, 220, 0.28)' : 'rgba(44, 74, 110, 0.24)'
		},
		neutral: {
			accent: dark ? '#B0B7C3' : '#475467',
			surface: dark ? 'rgba(255, 255, 255, 0.03)' : '#F8F9FA',
			badgeBg: dark ? 'rgba(176, 183, 195, 0.14)' : 'rgba(71, 84, 103, 0.09)',
			border: theme.palette.divider
		},
		closing: {
			accent: dark ? '#D0D7DE' : '#1D2939',
			surface: dark ? 'rgba(255, 255, 255, 0.05)' : '#F4F6F8',
			badgeBg: dark ? 'rgba(208, 215, 222, 0.16)' : 'rgba(29, 41, 57, 0.10)',
			border: dark ? 'rgba(208, 215, 222, 0.30)' : '#CBD4DF'
		}
	};
}

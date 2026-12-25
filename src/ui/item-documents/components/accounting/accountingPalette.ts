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
			accent: theme.palette.tone.done.main,
			surface: dark ? 'rgba(107, 191, 142, 0.08)' : '#F3F7F4',
			badgeBg: theme.palette.tone.done.soft,
			border: theme.palette.tone.done.main
		},
		outbound: {
			accent: theme.palette.tone.danger.main,
			surface: dark ? 'rgba(224, 142, 142, 0.08)' : '#FAF4F4',
			badgeBg: theme.palette.tone.danger.soft,
			border: theme.palette.tone.danger.main
		},
		adjustment: {
			accent: theme.palette.primary.main,
			surface: dark ? 'rgba(142, 180, 220, 0.08)' : '#F3F6FA',
			badgeBg: theme.palette.primary.soft,
			border: theme.palette.primary.main
		},
		neutral: {
			accent: theme.palette.text.secondary,
			surface: dark ? 'rgba(255, 255, 255, 0.03)' : '#F8F9FA',
			badgeBg: theme.palette.action.hover,
			border: theme.palette.divider
		},
		closing: {
			accent: theme.palette.primary.main,
			surface: dark ? 'rgba(255, 255, 255, 0.05)' : '#F4F6F8',
			badgeBg: theme.palette.primary.soft,
			border: theme.palette.divider
		}
	};
}

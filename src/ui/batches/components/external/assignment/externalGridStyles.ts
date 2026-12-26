import { useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';

/** The cells of both listings of purchased animals, the flat one and the one by supplier. */
export function useExternalGridStyles() {
	const theme = useTheme();
	const border = theme.palette.divider;

	return {
		border,
		active: theme.palette.primary.main,
		isDark: theme.palette.mode === 'dark',
		headerBg: theme.palette.background.default,
		zebraBg: alpha(theme.palette.text.primary, 0.02),
		headerCell: {
			py: 1.5,
			px: 1.5,
			fontSize: 'support',
			fontWeight: 600,
			color: 'text.secondary',
			borderBottom: '1px solid',
			borderRight: '1px solid',
			borderColor: border,
			whiteSpace: 'nowrap' as const,
			bgcolor: theme.palette.background.default
		},
		bodyCell: {
			px: 1.5,
			py: 1.2,
			borderRight: '1px solid',
			borderBottom: '1px solid',
			borderColor: border
		}
	};
}

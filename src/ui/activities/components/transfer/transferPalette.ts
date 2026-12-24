import { useTheme } from '@mui/material';

/** The surfaces of the batch pickers, resolved from the theme for `alpha()` and nested tables. */
export interface TransferPalette {
	action: string;
	actionSoft: string;
	softBg: string;
	cardBorder: string;
}

export function useTransferPalette(): TransferPalette {
	const { palette } = useTheme();

	return {
		action: palette.primary.main,
		actionSoft: palette.primary.soft,
		softBg: palette.background.default,
		cardBorder: palette.divider
	};
}

export default useTransferPalette;

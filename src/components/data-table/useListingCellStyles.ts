import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';

/** The cells of a listing: one line of 46px, cut with an ellipsis, over the shared grid look. */
export function useListingCellStyles() {
	const grid = useGridCellStyles();
	const cell = {
		...grid.textCellSx,
		height: 46,
		overflow: 'hidden',
		textOverflow: 'ellipsis',
		whiteSpace: 'nowrap'
	} as const;
	const figure = { ...cell, fontVariantNumeric: 'tabular-nums' } as const;
	/** Totals stay in sight at the bottom of the frame; on a phone they close the list. */
	const foot = {
		...figure,
		height: 38,
		position: { xs: 'static', sm: 'sticky' },
		// One pixel under the edge: flush with it, the rows that pass below show through.
		bottom: '-1px',
		zIndex: 2,
		bgcolor: grid.headerBg,
		color: 'text.primary',
		fontSize: 'support',
		fontWeight: 600,
		boxShadow: `inset 0 1px 0 ${grid.theme.palette.divider}`
	} as const;

	return { ...grid, cell, figure, foot };
}

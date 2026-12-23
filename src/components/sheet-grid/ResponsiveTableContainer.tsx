import { useRef } from 'react';
import MuiTableContainer, { type TableContainerProps } from '@mui/material/TableContainer';
import type { SxProps, Theme } from '@mui/material/styles';
import { useIsPhone } from '@/hooks/useIsPhone';
import { cardTableSx } from './cardTableSx';
import { useTableColumns } from './useTableColumns';

interface ResponsiveTableContainerProps extends TableContainerProps {
	component?: React.ElementType;
	/** Of the Paper given as `component`. */
	variant?: 'elevation' | 'outlined';
	/** On a phone: each row as a card, or (a matrix, where both axes are read) the table scrolled sideways. */
	phoneLayout?: 'cards' | 'scroll';
}

/** With little height (a phone on its side) a frame of its own would leave two rows in sight. */
const SHORT_SCREEN = '@media (max-height:560px)';

/** The TableContainer of the app: use it instead of the MUI one, whose table does not fit a phone. */
export default function ResponsiveTableContainer({
	phoneLayout = 'cards',
	sx,
	...rest
}: ResponsiveTableContainerProps) {
	const ref = useRef<HTMLDivElement>(null);
	const isPhone = useIsPhone();
	const asCards = isPhone && phoneLayout === 'cards';
	const table = useTableColumns(ref, asCards);
	const own = (Array.isArray(sx) ? sx : [sx]) as SxProps<Theme>[];

	return (
		<MuiTableContainer
			ref={ref}
			{...rest}
			sx={
				[
					...own,
					{ [SHORT_SCREEN]: { maxHeight: 'none !important' } },
					// Before the columns are known: a long sheet decides then which rows to mount.
					asCards && { maxHeight: 'none !important' },
					table.columns.length > 0 && cardTableSx(table)
				] as SxProps<Theme>
			}
		/>
	);
}

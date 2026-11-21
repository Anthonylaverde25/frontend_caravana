import React from 'react';
import { TableCell, TextField, Tooltip } from '@mui/material';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';

interface TroopDisabledCellProps {
	value: string;
	width?: number;
	minWidth?: number;
	align?: 'left' | 'center' | 'right';
	tooltip?: string;
	ariaLabel?: string;
	/** Highlights a disabled cell when validation still targets it (e.g. duplicate breed without coats). */
	error?: boolean;
}

/**
 * Standard read-only / non-applicable spreadsheet cell rendered as a disabled grey input
 * using the canonical `useGridCellStyles` tokens.
 */
export const TroopDisabledCell: React.FC<TroopDisabledCellProps> = ({
	value,
	width,
	minWidth,
	align = 'left',
	tooltip,
	ariaLabel,
	error = false
}) => {
	const { cellSx, inputSx, errorRing } = useGridCellStyles();

	const field = (
		<TextField
			fullWidth
			size="small"
			variant="outlined"
			disabled
			error={error}
			value={value}
			inputProps={{
				...(ariaLabel ? { 'aria-label': ariaLabel } : {}),
				...(align !== 'left' ? { style: { textAlign: align } } : {})
			}}
			sx={inputSx}
		/>
	);

	return (
		<TableCell
			sx={{
				...cellSx,
				...(width ? { width } : {}),
				...(minWidth ? { minWidth } : {}),
				...(error ? errorRing : {})
			}}
		>
			{tooltip ? (
				<Tooltip
					title={tooltip}
					disableInteractive
				>
					{field}
				</Tooltip>
			) : (
				field
			)}
		</TableCell>
	);
};

export default TroopDisabledCell;

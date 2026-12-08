import { TableCell, TextField } from '@mui/material';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';

interface FiscalLinePriceCellProps {
	value: string;
	/** A delivery note without prices: the cell stays grey (DC14). */
	unpriced: boolean;
	error?: string;
	onChange: (value: string) => void;
}

/** "Precio u.": as the paper prints it. */
export default function FiscalLinePriceCell({ value, unpriced, error, onChange }: FiscalLinePriceCellProps) {
	const { cellSx, inputSx, errorRing } = useGridCellStyles();

	return (
		<TableCell
			sx={{ ...cellSx, width: 110, bgcolor: unpriced ? 'action.hover' : undefined, ...(error ? errorRing : {}) }}
		>
			<TextField
				fullWidth
				size="small"
				value={unpriced ? '' : value}
				disabled={unpriced}
				sx={inputSx}
				inputProps={{ inputMode: 'decimal' }}
				onChange={(e) => onChange(e.target.value)}
			/>
		</TableCell>
	);
}

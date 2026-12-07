import { TableCell, TextField, Tooltip } from '@mui/material';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import { FiscalLineState } from './fiscalEntryState';

interface FiscalLineQuantityCellProps {
	line: FiscalLineState;
	error?: string;
	onChange: (inputQuantity: string) => void;
}

/** The quantity of a line; on a read row, what the paper said (quantity, unit, description). */
export default function FiscalLineQuantityCell({ line, error, onChange }: FiscalLineQuantityCellProps) {
	const { cellSx, inputSx, errorRing } = useGridCellStyles();
	const read = line.read;
	const unit = read?.paperUnit?.printed;

	return (
		<TableCell sx={{ ...cellSx, width: 90, ...(error ? errorRing : {}) }}>
			<Tooltip
				title={
					read?.quantity
						? `El papel dice: ${read.quantity}${unit ? ` ${unit}` : ''} · ${read.description}`
						: ''
				}
			>
				<TextField
					fullWidth
					size="small"
					value={line.inputQuantity}
					sx={inputSx}
					inputProps={{ inputMode: 'decimal' }}
					onChange={(e) => onChange(e.target.value)}
				/>
			</Tooltip>
		</TableCell>
	);
}

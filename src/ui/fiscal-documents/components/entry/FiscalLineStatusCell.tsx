import { IconButton, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { SheetGridStatusCell } from 'src/components/sheet-grid/SheetGridStatusCell';
import { FiscalLineState, isBlankLine } from './fiscalEntryState';

interface FiscalLineStatusCellProps {
	line: FiscalLineState;
	error?: string;
	warning?: string;
	info?: string;
	onRemove: () => void;
}

/** The last cell of a row: what the row has to tell, and "Quitar renglón" (struck through on a note line). */
export default function FiscalLineStatusCell({ line, error, warning, info, onRemove }: FiscalLineStatusCellProps) {
	return (
		<SheetGridStatusCell
			error={error}
			warning={warning}
			info={info}
			keepChildren={!error && !!warning}
		>
			{!isBlankLine(line) && (
				<Tooltip
					title={line.removed ? 'Quedará como renglón sin facturar. Volver a incluir' : 'Quitar renglón'}
				>
					<IconButton
						size="small"
						onClick={onRemove}
					>
						<FuseSvgIcon size={16}>
							{line.removed ? 'heroicons-outline:arrow-uturn-left' : 'heroicons-outline:x-mark'}
						</FuseSvgIcon>
					</IconButton>
				</Tooltip>
			)}
		</SheetGridStatusCell>
	);
}

import React from 'react';
import { Checkbox, SxProps, TableCell, Theme, Tooltip } from '@mui/material';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';

interface NotWeighedCellProps {
	checked: boolean;
	/** A weight typed, or the row not taken: nothing to declare. */
	disabled: boolean;
	onChange: (checked: boolean) => void;
	tag: string;
	/** Keeps the click from reaching a row that toggles on click. */
	onCellClick?: (e: React.MouseEvent) => void;
	/** The cell style of a table that is not a sheet grid. */
	sx?: SxProps<Theme>;
}

/**
 * "No se pesó": a calf is weaned with its weight or with this declaration. Disabled while a weight
 * is typed, so one row never says both.
 */
export const NotWeighedCell: React.FC<NotWeighedCellProps> = ({
	checked,
	disabled,
	onChange,
	tag,
	onCellClick,
	sx
}) => {
	const { cellSx } = useGridCellStyles();

	return (
		<TableCell
			align="center"
			sx={sx ?? { ...cellSx, px: 0 }}
			onClick={onCellClick}
		>
			<Tooltip title={disabled ? '' : 'Marcá si esta cría se destetó sin pesar: queda pendiente de pesar.'}>
				<span>
					<Checkbox
						size="small"
						checked={checked && !disabled}
						disabled={disabled}
						onChange={(e) => onChange(e.target.checked)}
						inputProps={{ 'aria-label': `${tag} no se pesó` }}
					/>
				</span>
			</Tooltip>
		</TableCell>
	);
};

export default NotWeighedCell;

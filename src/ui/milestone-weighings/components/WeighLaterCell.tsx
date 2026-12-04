import React from 'react';
import { Checkbox, SxProps, TableCell, Theme, Tooltip } from '@mui/material';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { WeighingMilestone } from '@/features/milestone-weighings/types';
import { weightLabel } from './milestoneWeighingFormat';

interface WeighLaterCellProps {
	milestone: WeighingMilestone;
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
 * «Se pesa después»: a calf is born or weaned with its weight or with this mark. Disabled while a
 * weight is typed, so one row never says both.
 */
export const WeighLaterCell: React.FC<WeighLaterCellProps> = ({
	milestone,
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
			<Tooltip title={disabled ? '' : `Se pesa después: queda pendiente su ${weightLabel(milestone)}, dentro del plazo de la empresa.`}>
				<span>
					<Checkbox
						size="small"
						checked={checked && !disabled}
						disabled={disabled}
						onChange={(e) => onChange(e.target.checked)}
						inputProps={{ 'aria-label': `${tag} se pesa después` }}
					/>
				</span>
			</Tooltip>
		</TableCell>
	);
};

export default WeighLaterCell;

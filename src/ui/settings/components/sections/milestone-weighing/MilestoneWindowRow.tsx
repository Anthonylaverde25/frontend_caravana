import React from 'react';
import { TableCell, TableRow, TextField, Typography } from '@mui/material';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { MilestoneWeighingWindow } from '@/features/milestone-weighings/types';
import { WINDOW_FIELDS, type WindowField } from './milestoneWindowFields';

interface MilestoneWindowRowProps {
	window: MilestoneWeighingWindow;
	draft: Record<WindowField, string>;
	readOnly: boolean;
	error: string | null;
	onChange: (field: WindowField, value: string) => void;
}

/** One milestone's scale: the last day of each stage, counted from the birth or the weaning. */
export const MilestoneWindowRow: React.FC<MilestoneWindowRowProps> = ({ window, draft, readOnly, error, onChange }) => {
	const { cellSx, inputSx, textCellSx, errorRing } = useGridCellStyles();
	const defaults = window.defaults;

	return (
		<TableRow>
			<TableCell sx={{ ...textCellSx, fontWeight: 600 }}>
				{window.milestone === 'BIRTH' ? 'Peso al nacer' : 'Peso de destete'}
				{defaults && (
					<Typography
						component="span"
						sx={{
							display: 'block',
							fontSize: '0.66rem',
							color: 'text.secondary'
						}}
					>
						Sugerido: {defaults.on_time_days} / {defaults.late_days} / {defaults.critical_days} /{' '}
						{defaults.last_warning_days} días
					</Typography>
				)}
			</TableCell>
			{WINDOW_FIELDS.map((field) => (
				<TableCell
					key={field.key}
					sx={{ ...cellSx, ...inputSx, ...(error ? errorRing : {}) }}
				>
					<TextField
						size="small"
						fullWidth
						type="number"
						disabled={readOnly}
						value={draft[field.key]}
						onChange={(e) => onChange(field.key, e.target.value)}
						inputProps={{
							min: 0,
							max: 365,
							'aria-label': `${field.label} (${window.milestone})`
						}}
					/>
				</TableCell>
			))}
			<TableCell sx={{ ...textCellSx, color: 'text.secondary', whiteSpace: 'nowrap' }}>
				Después: vencido
			</TableCell>
		</TableRow>
	);
};

export default MilestoneWindowRow;

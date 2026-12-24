import React from 'react';
import { Box, Checkbox, FormControlLabel, MenuItem, TextField } from '@mui/material';
import type { WeighingIncidentDeclaration } from '@/features/milestone-weighings/types';
import { INCIDENT_TYPES } from './milestoneWeighingFormat';

interface WeighingIncidentFieldProps {
	value: WeighingIncidentDeclaration | null;
	onChange: (value: WeighingIncidentDeclaration | null) => void;
}

const fieldSx = { borderRadius: '6px', bgcolor: 'action.hover' };

/**
 * Optional: a problem with the weighing (the scale broke, there was none…). Marked, it opens a
 * novedad for the calves left without weight; weighing later by itself needs none.
 */
export const WeighingIncidentField: React.FC<WeighingIncidentFieldProps> = ({ value, onChange }) => (
	<Box
		sx={{
			display: 'flex',
			flexWrap: 'wrap',
			alignItems: 'center',
			gap: 1.5,
			mb: 1.5
		}}
	>
		<FormControlLabel
			control={
				<Checkbox
					size="small"
					checked={value !== null}
					onChange={(e) => onChange(e.target.checked ? { type: 'SCALE_BROKEN', detail: null } : null)}
				/>
			}
			label="Hubo un problema con el pesaje (abre una novedad)"
			slotProps={{ typography: { fontSize: 'support' } }}
		/>
		{value && (
			<>
				<TextField
					select
					size="small"
					variant="filled"
					label="Motivo"
					value={value.type}
					onChange={(e) =>
						onChange({
							...value,
							type: e.target.value as WeighingIncidentDeclaration['type']
						})
					}
					InputProps={{ disableUnderline: true, sx: fieldSx }}
					sx={{ minWidth: 200 }}
				>
					{INCIDENT_TYPES.map((t) => (
						<MenuItem
							key={t.value}
							value={t.value}
						>
							{t.label}
						</MenuItem>
					))}
				</TextField>
				<TextField
					size="small"
					variant="filled"
					label="Detalle (opcional)"
					value={value.detail ?? ''}
					onChange={(e) => onChange({ ...value, detail: e.target.value || null })}
					InputProps={{ disableUnderline: true, sx: fieldSx }}
					inputProps={{ maxLength: 500 }}
					sx={{ flex: 1, minWidth: 220 }}
				/>
			</>
		)}
	</Box>
);

export default WeighingIncidentField;

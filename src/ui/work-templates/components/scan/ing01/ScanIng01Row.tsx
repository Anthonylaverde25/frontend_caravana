import React from 'react';
import { Autocomplete, IconButton, MenuItem, Select, TableCell, TableRow, TextField, useTheme } from '@mui/material';
import { Delete as DeleteIcon } from '@mui/icons-material';
import type { WorkTemplateScanRow } from '../types';

const COMMON_CATEGORIES = [
	'Vaquillona Reposición',
	'Vaquillona',
	'Vaca',
	'Toro',
	'Ternero',
	'Ternera',
	'Novillo',
	'Novillito',
	'Descarte'
];

const COMMON_BREEDS = ['Angus', 'Angus Negro', 'Angus Colorado', 'Hereford', 'Brangus', 'Braford', 'Holando', 'Cruza'];

const inputSx = { borderRadius: '4px', bgcolor: 'background.paper' } as const;

interface ScanIng01RowProps {
	row: WorkTemplateScanRow;
	/** Position of the row in the filtered list, across pages (what the edit handlers receive). */
	index: number;
	onChange: (index: number, field: keyof WorkTemplateScanRow, value: unknown) => void;
	onDelete: (index: number) => void;
}

/** One animal of an ING-01 sheet, every cell editable. */
export const ScanIng01Row: React.FC<ScanIng01RowProps> = ({ row, index, onChange, onDelete }) => {
	const isDark = useTheme().palette.mode === 'dark';
	const zebraBg = isDark ? 'rgba(255, 255, 255, 0.02)' : '#fafafa';
	const isZebra = index % 2 !== 0;

	return (
		<TableRow
			hover
			sx={{
				bgcolor: isZebra ? zebraBg : 'background.paper',
				'&:hover': { bgcolor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#f1f5f9' },
				'& td': {
					borderBottom: '1px solid',
					borderRight: '1px solid',
					borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#e2e8f0',
					py: 0.75,
					px: 1
				}
			}}
		>
			<TableCell sx={{ textAlign: 'center', fontWeight: 700, fontSize: '0.75rem', color: 'text.secondary' }}>
				{index + 1}
			</TableCell>

			<TableCell>
				<TextField
					value={row.caravana}
					onChange={(e) => onChange(index, 'caravana', e.target.value.toUpperCase())}
					variant="outlined"
					size="small"
					fullWidth
					placeholder="TAG-0001"
					InputProps={{ sx: { ...inputSx, fontWeight: 800, fontFamily: 'monospace', fontSize: '0.85rem' } }}
				/>
			</TableCell>

			<TableCell>
				<Autocomplete
					freeSolo
					options={COMMON_CATEGORIES}
					value={row.category || ''}
					onInputChange={(_, newValue) => onChange(index, 'category', newValue)}
					renderInput={(params) => (
						<TextField
							{...params}
							variant="outlined"
							size="small"
							placeholder="Categoría"
							InputProps={{
								...params.InputProps,
								sx: { ...inputSx, fontSize: '0.8rem', fontWeight: 600 }
							}}
						/>
					)}
				/>
			</TableCell>

			<TableCell sx={{ textAlign: 'center' }}>
				<Select
					value={row.sex === 'H' || row.sex === 'Hembra' ? 'H' : 'M'}
					onChange={(e) => onChange(index, 'sex', e.target.value)}
					variant="outlined"
					size="small"
					fullWidth
					sx={{ ...inputSx, fontSize: '0.8rem', fontWeight: 800, textAlign: 'center' }}
				>
					<MenuItem value="M">M (Macho)</MenuItem>
					<MenuItem value="H">H (Hembra)</MenuItem>
				</Select>
			</TableCell>

			<TableCell>
				<Autocomplete
					freeSolo
					options={COMMON_BREEDS}
					value={row.breed || ''}
					onInputChange={(_, newValue) => onChange(index, 'breed', newValue)}
					renderInput={(params) => (
						<TextField
							{...params}
							variant="outlined"
							size="small"
							placeholder="Raza"
							InputProps={{ ...params.InputProps, sx: { ...inputSx, fontSize: '0.8rem' } }}
						/>
					)}
				/>
			</TableCell>

			<TableCell sx={{ textAlign: 'center' }}>
				<TextField
					value={row.teeth}
					type="number"
					onChange={(e) => onChange(index, 'teeth', e.target.value)}
					variant="outlined"
					size="small"
					placeholder="0"
					InputProps={{ sx: { ...inputSx, textAlign: 'center', fontSize: '0.8rem' } }}
				/>
			</TableCell>

			<TableCell sx={{ textAlign: 'right' }}>
				<TextField
					value={row.entry_weight}
					type="number"
					onChange={(e) => onChange(index, 'entry_weight', e.target.value)}
					variant="outlined"
					size="small"
					placeholder="0.0"
					InputProps={{ sx: { ...inputSx, textAlign: 'right', fontWeight: 700, fontSize: '0.8rem' } }}
				/>
			</TableCell>

			<TableCell>
				<TextField
					value={row.observations}
					onChange={(e) => onChange(index, 'observations', e.target.value)}
					variant="outlined"
					size="small"
					fullWidth
					placeholder="Notas u observaciones"
					InputProps={{ sx: { ...inputSx, fontSize: '0.75rem' } }}
				/>
			</TableCell>

			<TableCell sx={{ borderRight: 0 }}>
				<IconButton
					size="small"
					color="error"
					onClick={() => onDelete(index)}
				>
					<DeleteIcon fontSize="small" />
				</IconButton>
			</TableCell>
		</TableRow>
	);
};

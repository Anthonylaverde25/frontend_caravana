import React from 'react';
import {
	Box,
	Checkbox,
	Chip,
	IconButton,
	Stack,
	TableCell,
	TableRow,
	TextField,
	Tooltip,
	Typography,
	alpha
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { ING03_FINDING_FIELDS, type Ing03Row } from '../../../hooks/useIng03Pages';
import type { Ing03Layout } from '../../../templates/ing03/ing03Columns';
import type { Ing03RowResolution } from './ing03Resolution';

export type Ing03EditableField =
	| 'caravana'
	| 'sexo'
	| 'cat'
	| 'raza'
	| 'pelaje'
	| 'lote'
	| 'ec'
	| 'peso'
	| 'ojo'
	| 'oreja'
	| 'aplomo';

export const ING03_FINDING_LABELS: Record<(typeof ING03_FINDING_FIELDS)[number][0], string> = {
	ojo: 'Ojo',
	oreja: 'Oreja',
	aplomo: 'Aplomo'
};

interface Ing03ReviewRowProps {
	row: Ing03Row;
	index: number;
	result: Ing03RowResolution | undefined;
	layout: Ing03Layout;
	showPageColumn: boolean;
	showLotColumn: boolean;
	totalColumns: number;
	locked: boolean;
	onChange: (id: string, field: Ing03EditableField, value: string) => void;
	onDelete: (id: string) => void;
}

/**
 * One scanned ING-03 row styled with the canonical SheetGrid spreadsheet tokens (matching
 * FullReceptionRow): borderless 40px cells with inset focus/error rings, centered finding
 * checkboxes, and a SheetGridStatusCell with row removal kept accessible even on error rows.
 */
export const Ing03ReviewRow: React.FC<Ing03ReviewRowProps> = ({
	row,
	index,
	result,
	layout,
	showPageColumn,
	showLotColumn,
	totalColumns,
	locked,
	onChange,
	onDelete
}) => {
	const { theme, cellSx, inputSx, indexSx, textCellSx, zebraBg } = useGridCellStyles();
	const { mixed, needsCategory, severalBreeds, averaged, written } = layout;
	const outcome = result?.outcome ?? 'ignored';
	const isError = outcome === 'error';

	const keepsCase = (field: Ing03EditableField) =>
		field === 'ec' || field === 'peso' || (written && (field === 'raza' || field === 'pelaje' || field === 'cat'));

	const cell = (field: Ing03EditableField, options: { monospace?: boolean; bold?: boolean; center?: boolean } = {}) => {
		const fieldHasError = result?.fix?.field === field;

		return (
			<TextField
				fullWidth
				variant="outlined"
				value={row[field]}
				disabled={locked}
				error={fieldHasError}
				onChange={(e) => onChange(row.id, field, keepsCase(field) ? e.target.value : e.target.value.toUpperCase())}
				inputProps={{
					style: {
						fontFamily: options.monospace ? 'monospace' : undefined,
						fontWeight: options.bold ? 700 : undefined,
						textAlign: options.center ? 'center' : undefined
					}
				}}
				sx={inputSx}
			/>
		);
	};

	/** A candidate replaces what was written; a full "Breed Coat" label also clears the coat cell. */
	const pick = (field: 'raza' | 'pelaje' | 'cat', candidate: string) => {
		onChange(row.id, field, candidate.toUpperCase());

		if (field === 'raza' && candidate.includes(' ')) onChange(row.id, 'pelaje', '');
	};

	const errorMessage = result?.note?.severity === 'error' ? result.note.message : undefined;
	const warningMessage = result?.note?.severity === 'warning' ? result.note.message : undefined;
	const infoMessage = result?.note?.severity === 'info' ? result.note.message : undefined;

	return (
		<>
			<TableRow
				data-scan-row-id={row.id}
				sx={{
					'&:nth-of-type(even)': { bgcolor: zebraBg },
					...(isError ? { bgcolor: `${alpha(theme.palette.error.main, 0.04)} !important` } : {})
				}}
			>
				<TableCell align="center" sx={indexSx}>
					{index + 1}
				</TableCell>
				{showPageColumn && (
					<TableCell align="center" sx={{ ...textCellSx, color: 'text.secondary', fontSize: '0.75rem', px: 0.75 }}>
						{row.pageNumber ?? '—'}
					</TableCell>
				)}
				<TableCell sx={cellSx}>{cell('caravana', { monospace: true, bold: true })}</TableCell>
				{mixed && <TableCell sx={cellSx}>{cell('sexo', { monospace: true, bold: true, center: true })}</TableCell>}
				{needsCategory && (
					<TableCell sx={cellSx}>{cell('cat', { monospace: !written, center: !written })}</TableCell>
				)}
				{severalBreeds && (
					<TableCell sx={cellSx}>{cell('raza', { monospace: !written, center: !written })}</TableCell>
				)}
				{severalBreeds && written && <TableCell sx={cellSx}>{cell('pelaje')}</TableCell>}
				{showLotColumn && (
					<TableCell sx={cellSx}>{cell('lote', { monospace: true, bold: true, center: true })}</TableCell>
				)}
				<TableCell sx={cellSx}>{cell('ec', { center: true })}</TableCell>
				{!averaged && <TableCell sx={cellSx}>{cell('peso')}</TableCell>}
				{ING03_FINDING_FIELDS.map(([field]) => (
					<TableCell key={field} align="center" sx={cellSx}>
						<Checkbox
							size="small"
							checked={row[field] !== ''}
							disabled={locked}
							onChange={(e) => onChange(row.id, field, e.target.checked ? 'X' : '')}
							inputProps={{ 'aria-label': `Lesión ${ING03_FINDING_LABELS[field]}: ${row.caravana || `fila ${index + 1}`}` }}
						/>
					</TableCell>
				))}
				<SheetGridStatusCell error={errorMessage} warning={warningMessage} info={infoMessage} keepChildren>
					<Tooltip title="Quitar renglón">
						<span>
							<IconButton
								size="small"
								disabled={locked}
								onClick={() => onDelete(row.id)}
								sx={{ color: 'text.disabled', ml: 0.25, '&:hover': { color: theme.palette.error.main } }}
							>
								<FuseSvgIcon size={16}>heroicons-outline:x-mark</FuseSvgIcon>
							</IconButton>
						</span>
					</Tooltip>
				</SheetGridStatusCell>
			</TableRow>

			{result?.fix && !locked && (
				<TableRow sx={{ bgcolor: alpha(theme.palette.error.main, 0.04) }}>
					<TableCell colSpan={totalColumns} sx={{ ...cellSx, borderRight: 0, px: 1.5, py: 0.75 }}>
						<Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
							<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color: 'error.main' }}>
								<FuseSvgIcon size={14}>heroicons-outline:sparkles</FuseSvgIcon>
								<Typography variant="caption" sx={{ fontWeight: 700, color: 'error.main' }}>
									{result.note?.message ?? 'Sugerencias:'}
								</Typography>
							</Box>
							{result.fix.candidates.map((candidate) => (
								<Chip
									key={candidate}
									size="small"
									variant="outlined"
									color="primary"
									label={candidate}
									onClick={() => pick(result.fix!.field, candidate)}
									sx={{ fontWeight: 600, borderRadius: '6px', height: 22, fontSize: '0.74rem' }}
								/>
							))}
						</Stack>
					</TableCell>
				</TableRow>
			)}
		</>
	);
};

export default Ing03ReviewRow;

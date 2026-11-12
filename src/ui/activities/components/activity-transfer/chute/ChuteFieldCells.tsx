import { MenuItem, TableCell, TextField, Typography } from '@mui/material';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { TransferAnimalRow } from '../activityTransfer';
import { chuteDraftError, teethLabel, teethOptionsFrom, type ChuteDraft } from './chuteFields';

interface ChuteFieldCellsProps {
	row: TransferAnimalRow;
	draft: ChuteDraft | undefined;
	/** Not ticked or untagged: the animal does not move, so nothing is measured. */
	disabled: boolean;
	onChange: (patch: Partial<ChuteDraft>) => void;
}

/**
 * "Peso nuevo", "Dientes" and "Observación" of one animal, as measured at the chute. Empty is no
 * change: the current weight is the placeholder and the current dentition the first option.
 */
export default function ChuteFieldCells({ row, draft, disabled, onChange }: ChuteFieldCellsProps) {
	const { cellSx, inputSx } = useGridCellStyles();
	const teethOptions = teethOptionsFrom(row.teeth);
	const changedSx = (changed: boolean) => ({
		...inputSx,
		'& .MuiInputBase-input': { fontWeight: changed ? 700 : 400, color: changed ? 'primary.main' : 'text.primary' }
	});

	return (
		<>
			<TableCell sx={cellSx}>
				<TextField
					fullWidth
					size="small"
					disabled={disabled}
					value={disabled ? '' : (draft?.weight ?? '')}
					onClick={(e) => e.stopPropagation()}
					onChange={(e) => onChange({ weight: e.target.value })}
					placeholder={row.weight != null ? row.weight.toLocaleString('es-AR') : '—'}
					error={!disabled && chuteDraftError(draft) !== null}
					inputProps={{
						inputMode: 'decimal',
						'aria-label': `Peso nuevo de ${row.tag}`,
						style: { textAlign: 'right' }
					}}
					sx={changedSx(Boolean(draft?.weight))}
				/>
			</TableCell>
			<TableCell
				sx={cellSx}
				onClick={(e) => e.stopPropagation()}
			>
				<TextField
					select
					fullWidth
					size="small"
					disabled={disabled || teethOptions.length === 0}
					value={disabled ? '' : (draft?.teeth ?? '')}
					onChange={(e) => onChange({ teeth: e.target.value || undefined })}
					SelectProps={{
						displayEmpty: true,
						renderValue: (value) => (value ? String(value) : teethLabel(row.teeth))
					}}
					inputProps={{ 'aria-label': `Dientes de ${row.tag}` }}
					sx={changedSx(Boolean(draft?.teeth))}
				>
					<MenuItem value="">
						<Typography
							component="span"
							variant="body2"
							color="text.secondary"
						>
							{`${teethLabel(row.teeth)} (actual)`}
						</Typography>
					</MenuItem>
					{teethOptions.map((option) => (
						<MenuItem
							key={option.value}
							value={option.value}
							sx={{ fontSize: '0.85rem' }}
						>
							{option.label}
						</MenuItem>
					))}
				</TextField>
			</TableCell>
			<TableCell sx={cellSx}>
				<TextField
					fullWidth
					size="small"
					disabled={disabled}
					value={disabled ? '' : (draft?.observations ?? '')}
					onClick={(e) => e.stopPropagation()}
					onChange={(e) => onChange({ observations: e.target.value })}
					placeholder="—"
					inputProps={{ maxLength: 500, 'aria-label': `Observación de ${row.tag}` }}
					sx={inputSx}
				/>
			</TableCell>
		</>
	);
}

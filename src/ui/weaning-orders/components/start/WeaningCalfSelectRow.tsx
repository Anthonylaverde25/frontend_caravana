import React from 'react';
import { Checkbox, MenuItem, TableCell, TableRow, TextField, Typography } from '@mui/material';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { BirthHistoryRecord } from '@/features/gestation/hooks/useBirthHistory';
import type { DestinationChoice } from './useCalfDestinations';
import type { CalfMeasure } from './useCalfMeasures';
import type { CalfCategories } from './useCalfCategories';
import type { CalfRowProblems } from './useCalfRowProblems';
import WeaningCalfCategoryCells from './WeaningCalfCategoryCells';
import WeighLaterCell from '@/ui/milestone-weighings/components/WeighLaterCell';

/** The "Lote destino" cell, when the order sends each calf to its own batch. */
export interface CalfDestinationCell {
	choices: DestinationChoice[];
	/** What an empty cell means: decided at the chute (orders) or still to choose (registers). */
	emptyLabel: string;
	refOf: (calfId: number) => string | null;
	/** Why a batch cannot take this calf: listed, disabled, with its reason. */
	refusalOf?: (calf: BirthHistoryRecord, ref: string) => string | null;
	onChange: (calfId: number, ref: string | null) => void;
}

/** The "Peso (kg)", "Se pesa después" and "Observaciones" cells, when the weaning already happened. */
export interface CalfMeasureCells {
	valueOf: (calfId: number) => CalfMeasure;
	onChange: (calfId: number, patch: Partial<CalfMeasure>) => void;
}

interface WeaningCalfSelectRowProps {
	calf: BirthHistoryRecord;
	chosen: boolean;
	onToggle: () => void;
	destination?: CalfDestinationCell;
	measures?: CalfMeasureCells;
	/** "Categoría" and "Categoría nueva", when the weaning already happened. */
	categories?: CalfCategories;
	/** What the server refused about the calf: told in the status column, ring on the cell to fix. */
	problems?: CalfRowProblems;
}

const sexLabel = (sex: string | null) => (sex === 'M' ? 'Macho' : sex === 'H' ? 'Hembra' : '—');

/**
 * One calf at foot of the selector: a click anywhere on the row picks it or drops it. With a batch
 * per calf, its "Lote destino" is chosen in its own cell once the calf is picked; a weaning that
 * already happened also takes its weight and notes. Until the calf is picked those cells stay
 * visible, disabled. Registering also shows its category and the new one it takes, if any.
 */
export const WeaningCalfSelectRow: React.FC<WeaningCalfSelectRowProps> = ({
	calf,
	chosen,
	onToggle,
	destination,
	measures,
	categories,
	problems
}) => {
	const { cellSx, inputSx, indexSx, textCellSx, zebraBg, selectedBg, errorRing } = useGridCellStyles();
	const problem = chosen ? (problems?.of(calf) ?? null) : null;
	const ringOn = (cell: 'destination' | 'weight') => (problem?.cells.has(cell) ? errorRing : undefined);
	const measure =
		measures && chosen ? measures.valueOf(calf.calf_id) : { weight: '', notWeighed: false, observations: '' };
	// Typing in a cell must not drop the calf: the row toggles on click.
	const keepRow = (e: React.MouseEvent) => chosen && e.stopPropagation();

	return (
		<TableRow
			hover
			onClick={onToggle}
			sx={{
				cursor: 'pointer',
				'&:nth-of-type(even)': { bgcolor: zebraBg },
				...(chosen && { bgcolor: `${selectedBg} !important` })
			}}
		>
			<TableCell
				align="center"
				sx={{ ...indexSx, width: 44 }}
			>
				<Checkbox
					size="small"
					checked={chosen}
					tabIndex={-1}
					disableRipple
				/>
			</TableCell>
			<TableCell sx={textCellSx}>
				<Typography
					component="span"
					sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'data', color: 'primary.main' }}
				>
					{calf.calf_identification}
				</Typography>
			</TableCell>
			<TableCell sx={{ ...textCellSx, fontVariantNumeric: 'tabular-nums' }}>{calf.mother_identification}</TableCell>
			<TableCell sx={textCellSx}>{sexLabel(calf.calf_sex)}</TableCell>
			<TableCell sx={{ ...textCellSx, color: 'text.secondary', whiteSpace: 'nowrap' }}>
				{calf.birth_date}
			</TableCell>
			{categories && (
				<WeaningCalfCategoryCells
					calf={calf}
					chosen={chosen}
					categories={categories}
					onCellClick={keepRow}
					hasError={problem?.cells.has('category') ?? false}
				/>
			)}
			{destination && (
				<TableCell
					sx={{ ...cellSx, ...inputSx, ...ringOn('destination') }}
					onClick={keepRow}
				>
					<TextField
						select
						size="small"
						fullWidth
						disabled={!chosen}
						value={chosen ? (destination.refOf(calf.calf_id) ?? '') : ''}
						onChange={(e) => destination.onChange(calf.calf_id, e.target.value || null)}
						SelectProps={{ displayEmpty: true }}
						inputProps={{ 'aria-label': `Lote destino de ${calf.calf_identification}` }}
					>
						<MenuItem value="">
							<Typography
								variant="body2"
								color="text.secondary"
							>
								{chosen ? destination.emptyLabel : ''}
							</Typography>
						</MenuItem>
						{destination.choices.map((choice) => {
							const refusal = chosen ? (destination.refusalOf?.(calf, choice.ref) ?? null) : null;

							return (
								<MenuItem
									key={choice.ref}
									value={choice.ref}
									disabled={refusal !== null}
									sx={{ flexDirection: 'column', alignItems: 'flex-start' }}
								>
									{choice.label}
									{refusal && (
										<Typography
											variant="caption"
											color="text.secondary"
										>
											{refusal}
										</Typography>
									)}
								</MenuItem>
							);
						})}
					</TextField>
				</TableCell>
			)}
			{measures && (
				<TableCell
					sx={{ ...cellSx, ...inputSx, ...ringOn('weight') }}
					onClick={keepRow}
				>
					<TextField
						size="small"
						fullWidth
						disabled={!chosen}
						value={measure.weight}
						onChange={(e) => measures.onChange(calf.calf_id, { weight: e.target.value })}
						inputProps={{ inputMode: 'decimal', 'aria-label': `Peso de ${calf.calf_identification}` }}
					/>
				</TableCell>
			)}
			{measures && (
				<WeighLaterCell
					milestone="WEANING"
					tag={calf.calf_identification ?? ''}
					checked={measure.notWeighed}
					disabled={!chosen || measure.weight.trim() !== ''}
					onChange={(notWeighed) => measures.onChange(calf.calf_id, { notWeighed })}
					onCellClick={keepRow}
				/>
			)}
			{measures && (
				<TableCell
					sx={{ ...cellSx, ...inputSx }}
					onClick={keepRow}
				>
					<TextField
						size="small"
						fullWidth
						disabled={!chosen}
						value={measure.observations}
						onChange={(e) => measures.onChange(calf.calf_id, { observations: e.target.value })}
						inputProps={{ 'aria-label': `Observaciones de ${calf.calf_identification}` }}
					/>
				</TableCell>
			)}
			<SheetGridStatusCell error={problem?.message} />
		</TableRow>
	);
};

export default WeaningCalfSelectRow;

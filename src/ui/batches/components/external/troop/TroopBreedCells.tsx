import React from 'react';
import { Box, MenuItem, TableCell, TextField, Tooltip } from '@mui/material';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { Breed } from '@/core/breeds/domain/entities/Breed';
import TroopDisabledCell from './TroopDisabledCell';
import type { IndexedBreed, TroopBreeds } from './useTroopBreeds';
import { type BreedFieldErrors, letterOf, parseOptionalNumber } from './troopGridHelpers';

interface TroopBreedCellsProps {
	/** Breed entry and its global index; null when a category has no own breed under legacy whole-troop mode. */
	breed: IndexedBreed | null;
	catalogue: Breed[];
	isLoading: boolean;
	troopBreeds: TroopBreeds;
	errors?: BreedFieldErrors;
	/** Whether the `Cab. raza` column is rendered in the grid. */
	showBreedHeadColumn: boolean;
	/** Whether `Cab. raza` is editable for this row (only rows belonging to a multi-breed category). */
	canEditBreedHead: boolean;
	/** Tooltip shown on the disabled `Cab. raza` cell when `showBreedHeadColumn` is true and `!canEditBreedHead`. */
	disabledBreedHeadTooltip?: string;
}

/**
 * Right-side spreadsheet cells shared by primary category rows, extra breed sub-rows, and
 * legacy whole-troop rows: `Letra`, `Raza`, `Pelaje`, and optional `Cab. raza`.
 */
export const TroopBreedCells: React.FC<TroopBreedCellsProps> = ({
	breed,
	catalogue,
	isLoading,
	troopBreeds,
	errors,
	showBreedHeadColumn,
	canEditBreedHead,
	disabledBreedHeadTooltip = 'Todas las cabezas de la categoría son de esta raza'
}) => {
	const { cellSx, inputSx, textCellSx } = useGridCellStyles();

	if (!breed) {
		return (
			<>
				<TroopDisabledCell
					width={48}
					align="center"
					value="—"
				/>
				<TroopDisabledCell
					minWidth={148}
					value="Usa raza de la tropa"
					tooltip="Agregá una raza si querés especificar esta categoría"
				/>
				<TroopDisabledCell
					width={128}
					value="—"
				/>
				{showBreedHeadColumn && (
					<TroopDisabledCell
						width={88}
						align="right"
						value="—"
					/>
				)}
			</>
		);
	}

	const { entry, index } = breed;
	const letter = letterOf(index);
	const colors = catalogue.find((b) => b.id === entry.breed_id)?.colors ?? [];
	const coatDisabled = entry.breed_id == null || colors.length === 0;
	const coatTooltip =
		entry.breed_id == null
			? 'Elegí primero la raza'
			: colors.length === 0
				? 'Sin pelajes cargados para esta raza'
				: undefined;

	return (
		<>
			<TableCell
				align="center"
				sx={{
					...textCellSx,
					width: 48,
					px: 0.5,
					fontVariantNumeric: 'tabular-nums',
					fontWeight: 600,
					fontSize: 'data',
					color: 'text.secondary'
				}}
			>
				<Tooltip
					title={`Raza ${letter}: la letra que se anota en la manga`}
					disableInteractive
				>
					<Box
						component="span"
						sx={{ display: 'inline-block', width: '100%' }}
					>
						{letter}
					</Box>
				</Tooltip>
			</TableCell>

			<TableCell sx={{ ...cellSx, minWidth: 148 }}>
				<TextField
					select
					fullWidth
					size="small"
					variant="outlined"
					value={entry.breed_id ?? ''}
					error={Boolean(errors?.breed_id)}
					onChange={(e) => troopBreeds.update(index, { breed_id: Number(e.target.value), color_id: null })}
					SelectProps={{ displayEmpty: true }}
					inputProps={{ 'aria-label': `Raza ${letter}` }}
					sx={inputSx}
				>
					<MenuItem
						value=""
						disabled
					>
						<Box
							component="em"
							sx={{ color: 'text.secondary' }}
						>
							{isLoading ? 'Cargando razas…' : 'Elegir raza'}
						</Box>
					</MenuItem>
					{catalogue.map((option) => (
						<MenuItem
							key={option.id}
							value={option.id}
						>
							{option.name}
						</MenuItem>
					))}
				</TextField>
			</TableCell>

			{coatDisabled ? (
				<TroopDisabledCell
					width={128}
					value={entry.breed_id != null && colors.length === 0 ? 'Sin pelajes' : '—'}
					tooltip={coatTooltip}
					ariaLabel={`Pelaje de la raza ${letter}`}
					error={Boolean(errors?.color_id)}
				/>
			) : (
				<TableCell sx={{ ...cellSx, width: 128 }}>
					<TextField
						select
						fullWidth
						size="small"
						variant="outlined"
						value={entry.color_id ?? ''}
						error={Boolean(errors?.color_id)}
						onChange={(e) =>
							troopBreeds.update(index, {
								color_id: e.target.value === '' ? null : Number(e.target.value)
							})
						}
						SelectProps={{ displayEmpty: true }}
						inputProps={{ 'aria-label': `Pelaje de la raza ${letter}` }}
						sx={inputSx}
					>
						<MenuItem value="">
							<Box
								component="em"
								sx={{ color: 'text.secondary' }}
							>
								Sin declarar
							</Box>
						</MenuItem>
						{colors.map((color) => (
							<MenuItem
								key={color.id}
								value={color.id}
							>
								{color.name}
							</MenuItem>
						))}
					</TextField>
				</TableCell>
			)}

			{showBreedHeadColumn &&
				(canEditBreedHead ? (
					<TableCell sx={{ ...cellSx, width: 88 }}>
						<TextField
							fullWidth
							size="small"
							variant="outlined"
							type="number"
							placeholder="Opcional"
							value={entry.head_count ?? ''}
							error={Boolean(errors?.head_count)}
							onChange={(e) =>
								troopBreeds.update(index, { head_count: parseOptionalNumber(e.target.value) })
							}
							inputProps={{
								min: 1,
								'aria-label': `Cabezas de la raza ${letter}`,
								style: { textAlign: 'right' }
							}}
							sx={inputSx}
						/>
					</TableCell>
				) : (
					<TroopDisabledCell
						width={88}
						align="right"
						value="—"
						tooltip={disabledBreedHeadTooltip}
					/>
				))}
		</>
	);
};

export default TroopBreedCells;

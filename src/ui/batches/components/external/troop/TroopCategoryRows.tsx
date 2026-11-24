import React from 'react';
import { Box, MenuItem, TableCell, TableRow, TextField } from '@mui/material';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { Breed } from '@/core/breeds/domain/entities/Breed';
import type { ExternalBatchForm } from '../externalFormParts';
import type { TroopSexes } from '../useTroopSexes';
import TroopBreedCells from './TroopBreedCells';
import TroopRowActionCell from './TroopRowActionCell';
import TroopBreedSexCells from './TroopBreedSexCells';
import TroopSexCells from './TroopSexCells';
import TroopSubBreedRow from './TroopSubBreedRow';
import type { TroopBreeds } from './useTroopBreeds';
import {
	type BreedFieldErrors,
	type CategoryOption,
	breedCountWarning,
	joinUniqueMessages,
	letterOf,
	parseOptionalNumber
} from './troopGridHelpers';

interface TroopCategoryRowsProps {
	form: ExternalBatchForm;
	index: number;
	categories: CategoryOption[];
	categoriesLoading: boolean;
	/** Category IDs already chosen on another line: each category appears once with all its heads. */
	taken: Set<number | null>;
	breedCatalogue: Breed[];
	breedsLoading: boolean;
	troopBreeds: TroopBreeds;
	breedErrors: (BreedFieldErrors | undefined)[];
	sexes: TroopSexes;
	showMixedSplit: boolean;
	hasMultiBreed: boolean;
	sexError?: string;
	canRemove: boolean;
	onRemove: () => void;
}

/**
 * One category line of the troop spreadsheet: a primary row holding category, heads, sex, and
 * first breed, plus continuation sub-rows for any extra breeds assigned to the same category.
 */
export const TroopCategoryRows: React.FC<TroopCategoryRowsProps> = ({
	form,
	index,
	categories,
	categoriesLoading,
	taken,
	breedCatalogue,
	breedsLoading,
	troopBreeds,
	breedErrors,
	sexes,
	showMixedSplit,
	hasMultiBreed,
	sexError,
	canRemove,
	onRemove
}) => {
	const { cellSx, indexSx, inputSx, zebraBg } = useGridCellStyles();
	const { watch, setValue, formState } = form;
	const position = index + 1;
	const categoryId = watch(`categories.${index}.category_id`);
	const rawHead = watch(`categories.${index}.head_count`);
	const parsedHead = Number(rawHead);
	const lineHead = Number.isFinite(parsedHead) && parsedHead > 0 ? parsedHead : null;
	const category = categories.find((c) => c.id === categoryId);
	const lineErrors = formState.errors.categories?.[index];

	const lineBreeds = troopBreeds.of(position);
	const firstBreed = lineBreeds[0] ?? null;
	const extraBreeds = lineBreeds.slice(1);
	const several = lineBreeds.length > 1;
	const isCalfRow = sexes.calfIndex === index;
	const rowBg = index % 2 === 1 ? zebraBg : 'transparent';

	const firstBreedErrors = firstBreed ? breedErrors[firstBreed.index] : undefined;
	// Mixed calves of several breeds: this row's Machos / Hembras are those of its first breed.
	const breedSplit = isCalfRow && sexes.breedSplit;
	const primaryRowError = joinUniqueMessages([
		lineErrors?.category_id?.message,
		lineErrors?.head_count?.message,
		isCalfRow && showMixedSplit ? sexError : undefined,
		firstBreedErrors?.breed_id?.message,
		firstBreedErrors?.color_id?.message,
		firstBreedErrors?.head_count?.message,
		firstBreedErrors?.male_count?.message
	]);
	const primaryRowWarning = breedCountWarning(lineBreeds, lineHead);

	return (
		<>
			<TableRow sx={{ bgcolor: rowBg }}>
				<TableCell
					align="center"
					sx={indexSx}
				>
					{position}
				</TableCell>

				<TableCell sx={{ ...cellSx, minWidth: 164 }}>
					<TextField
						select
						fullWidth
						size="small"
						variant="outlined"
						value={categoryId ?? ''}
						error={Boolean(lineErrors?.category_id)}
						onChange={(e) =>
							setValue(`categories.${index}.category_id`, Number(e.target.value), {
								shouldValidate: true,
								shouldDirty: true
							})
						}
						SelectProps={{ displayEmpty: true }}
						inputProps={{ 'aria-label': `Categoría fila ${position}` }}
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
								{categoriesLoading ? 'Cargando categorías…' : 'Elegir categoría'}
							</Box>
						</MenuItem>
						{categories.map((option) => (
							<MenuItem
								key={option.id}
								value={option.id}
								disabled={taken.has(option.id)}
							>
								{option.name}
							</MenuItem>
						))}
					</TextField>
				</TableCell>

				<TableCell sx={{ ...cellSx, width: 84 }}>
					<TextField
						fullWidth
						size="small"
						variant="outlined"
						type="number"
						value={rawHead ?? ''}
						error={Boolean(lineErrors?.head_count)}
						onChange={(e) =>
							setValue(`categories.${index}.head_count`, parseOptionalNumber(e.target.value), {
								shouldValidate: formState.isSubmitted || Boolean(lineErrors?.head_count),
								shouldDirty: true
							})
						}
						inputProps={{ min: 1, 'aria-label': `Cabezas fila ${position}`, style: { textAlign: 'right' } }}
						sx={inputSx}
					/>
				</TableCell>

				<TroopSexCells
					category={category}
					lineHead={lineHead}
					isCalfRow={isCalfRow}
					sexes={sexes}
					showMixedSplit={showMixedSplit}
					sexError={sexError}
					breedSplitCells={
						breedSplit ? (
							<TroopBreedSexCells
								breed={firstBreed}
								troopBreeds={troopBreeds}
								error={firstBreedErrors?.male_count?.message}
							/>
						) : undefined
					}
				/>

				<TroopBreedCells
					breed={firstBreed}
					catalogue={breedCatalogue}
					isLoading={breedsLoading}
					troopBreeds={troopBreeds}
					errors={firstBreedErrors}
					showBreedHeadColumn={hasMultiBreed}
					canEditBreedHead={several}
				/>

				<TroopRowActionCell
					error={primaryRowError}
					warning={primaryRowWarning}
					canRemoveCategory={canRemove}
					hasMultipleBreeds={several && firstBreed !== null}
					firstBreedLetter={firstBreed ? letterOf(firstBreed.index) : undefined}
					onRemoveCategory={onRemove}
					onRemoveFirstBreed={firstBreed ? () => troopBreeds.remove(firstBreed.index) : undefined}
				/>
			</TableRow>

			{extraBreeds.map((breed) => (
				<TroopSubBreedRow
					key={`sub-breed-${breed.index}`}
					breed={breed}
					parentPosition={position}
					parentCategoryName={category?.name}
					rowBg={rowBg}
					breedCatalogue={breedCatalogue}
					breedsLoading={breedsLoading}
					troopBreeds={troopBreeds}
					errors={breedErrors[breed.index]}
					showMixedSplit={showMixedSplit}
					hasMultiBreed={hasMultiBreed}
					breedSplit={breedSplit}
				/>
			))}
		</>
	);
};

export default TroopCategoryRows;

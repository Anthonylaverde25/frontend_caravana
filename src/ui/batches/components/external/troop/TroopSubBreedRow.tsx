import React from 'react';
import { IconButton, TableCell, TableRow, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { Breed } from '@/core/breeds/domain/entities/Breed';
import TroopBreedCells from './TroopBreedCells';
import TroopBreedSexCells from './TroopBreedSexCells';
import TroopDisabledCell from './TroopDisabledCell';
import type { IndexedBreed, TroopBreeds } from './useTroopBreeds';
import { type BreedFieldErrors, joinUniqueMessages, letterOf } from './troopGridHelpers';

interface TroopSubBreedRowProps {
	breed: IndexedBreed;
	parentPosition: number;
	parentCategoryName?: string;
	rowBg: string;
	breedCatalogue: Breed[];
	breedsLoading: boolean;
	troopBreeds: TroopBreeds;
	errors?: BreedFieldErrors;
	showMixedSplit: boolean;
	hasMultiBreed: boolean;
	/** Mixed calves of several breeds: this breed says its own Machos / Hembras. */
	breedSplit?: boolean;
}

/**
 * Continuation sub-row for an additional breed (B, C...) belonging to the same category line.
 * Category-level cells stay visible and disabled in grey while breed/coat/heads remain editable.
 */
export const TroopSubBreedRow: React.FC<TroopSubBreedRowProps> = ({
	breed,
	parentPosition,
	parentCategoryName,
	rowBg,
	breedCatalogue,
	breedsLoading,
	troopBreeds,
	errors,
	showMixedSplit,
	hasMultiBreed,
	breedSplit = false
}) => {
	const { theme, indexSx } = useGridCellStyles();
	const letter = letterOf(breed.index);
	const rowError = joinUniqueMessages([
		errors?.breed_id?.message,
		errors?.color_id?.message,
		errors?.head_count?.message,
		errors?.male_count?.message
	]);
	const parentTooltip = `Pertenece a la línea ${parentPosition}${parentCategoryName ? ` (${parentCategoryName})` : ''}`;

	return (
		<TableRow sx={{ bgcolor: rowBg }}>
			<TableCell
				align="center"
				sx={indexSx}
			>
				↳
			</TableCell>
			<TroopDisabledCell
				minWidth={164}
				value=""
				tooltip={parentTooltip}
			/>
			<TroopDisabledCell
				width={84}
				align="right"
				value="—"
			/>
			<TroopDisabledCell
				width={106}
				value="—"
			/>
			{showMixedSplit &&
				(breedSplit ? (
					<TroopBreedSexCells
						breed={breed}
						troopBreeds={troopBreeds}
						error={errors?.male_count?.message}
					/>
				) : (
					<>
						<TroopDisabledCell
							width={84}
							align="right"
							value="—"
						/>
						<TroopDisabledCell
							width={84}
							align="right"
							value="—"
						/>
					</>
				))}

			<TroopBreedCells
				breed={breed}
				catalogue={breedCatalogue}
				isLoading={breedsLoading}
				troopBreeds={troopBreeds}
				errors={errors}
				showBreedHeadColumn={hasMultiBreed}
				canEditBreedHead
			/>

			<SheetGridStatusCell
				error={rowError}
				keepChildren
			>
				<Tooltip title={`Quitar raza ${letter}`}>
					<IconButton
						size="small"
						onClick={() => troopBreeds.remove(breed.index)}
						aria-label={`Quitar raza ${letter}`}
						sx={{ color: 'text.disabled', '&:hover': { color: theme.palette.error.main } }}
					>
						<FuseSvgIcon size={15}>heroicons-outline:x-mark</FuseSvgIcon>
					</IconButton>
				</Tooltip>
			</SheetGridStatusCell>
		</TableRow>
	);
};

export default TroopSubBreedRow;

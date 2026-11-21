import React from 'react';
import { IconButton, TableCell, TableRow, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SheetGridGroupRow from '@/components/sheet-grid/SheetGridGroupRow';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { Breed } from '@/core/breeds/domain/entities/Breed';
import TroopBreedCells from './TroopBreedCells';
import TroopDisabledCell from './TroopDisabledCell';
import type { IndexedBreed, TroopBreeds } from './useTroopBreeds';
import { type BreedFieldErrors, joinUniqueMessages, letterOf } from './troopGridHelpers';

interface TroopWholeTroopRowsProps {
	items: IndexedBreed[];
	catalogue: Breed[];
	isLoading: boolean;
	troopBreeds: TroopBreeds;
	breedErrors: (BreedFieldErrors | undefined)[];
	columnCount: number;
	showMixedSplit: boolean;
	showBreedHeadColumn: boolean;
}

/**
 * Legacy whole-troop breed rows (`category_position == null` on multi-category drafts or scanned sheets).
 * Grouped at the bottom of the troop sheet via `SheetGridGroupRow`, always removable individually.
 */
export const TroopWholeTroopRows: React.FC<TroopWholeTroopRowsProps> = ({
	items,
	catalogue,
	isLoading,
	troopBreeds,
	breedErrors,
	columnCount,
	showMixedSplit,
	showBreedHeadColumn
}) => {
	const { theme, indexSx } = useGridCellStyles();

	if (items.length === 0) return null;

	return (
		<>
			<SheetGridGroupRow
				colSpan={columnCount}
				name="Raza de toda la tropa"
				caption="Aplica a las categorías sin raza propia"
			/>
			{items.map((breed) => {
				const errors = breedErrors[breed.index];
				const letter = letterOf(breed.index);
				const rowError = joinUniqueMessages([errors?.breed_id?.message, errors?.color_id?.message]);

				return (
					<TableRow key={`whole-troop-${breed.index}`}>
						<TableCell
							align="center"
							sx={indexSx}
						>
							*
						</TableCell>
						<TroopDisabledCell
							minWidth={164}
							value="Toda la tropa"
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
						{showMixedSplit && (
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
						)}

						<TroopBreedCells
							breed={breed}
							catalogue={catalogue}
							isLoading={isLoading}
							troopBreeds={troopBreeds}
							errors={errors}
							showBreedHeadColumn={showBreedHeadColumn}
							canEditBreedHead={false}
							disabledBreedHeadTooltip="Raza aplicada a toda la tropa"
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
			})}
		</>
	);
};

export default TroopWholeTroopRows;

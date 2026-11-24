import React from 'react';
import { TableCell, TextField } from '@mui/material';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import TroopDisabledCell from './TroopDisabledCell';
import { letterOf, parseOptionalNumber } from './troopGridHelpers';
import type { IndexedBreed, TroopBreeds } from './useTroopBreeds';

interface TroopBreedSexCellsProps {
	/** The breed of the calves this row holds; null while the line has no breed slot. */
	breed: IndexedBreed | null;
	troopBreeds: TroopBreeds;
	/** Validation error on the breed's split. */
	error?: string;
}

/**
 * `Machos` and `Hembras` of one breed of mixed calves ("5 Angus: 2 machos y 3 hembras"), in the same
 * columns the line uses when it has a single breed. Typing one sex fills the other with the rest of
 * the breed's head; with no head yet, both are typed and make it.
 */
export const TroopBreedSexCells: React.FC<TroopBreedSexCellsProps> = ({ breed, troopBreeds, error }) => {
	const { cellSx, inputSx } = useGridCellStyles();

	if (!breed) {
		return (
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
		);
	}

	const letter = letterOf(breed.index);
	const head = breed.entry.head_count ?? undefined;
	const cell = (sex: 'M' | 'H', value: number | null | undefined, label: string) => (
		<TableCell sx={{ ...cellSx, width: 84 }}>
			<TextField
				fullWidth
				size="small"
				variant="outlined"
				type="number"
				placeholder="Opcional"
				value={value ?? ''}
				error={Boolean(error)}
				onChange={(e) => troopBreeds.setSex(breed.index, sex, parseOptionalNumber(e.target.value))}
				inputProps={{ min: 0, max: head, 'aria-label': `${label} raza ${letter}`, style: { textAlign: 'right' } }}
				sx={inputSx}
			/>
		</TableCell>
	);

	return (
		<>
			{cell('M', breed.entry.male_count, 'Machos')}
			{cell('H', breed.entry.female_count, 'Hembras')}
		</>
	);
};

export default TroopBreedSexCells;

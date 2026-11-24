import React from 'react';
import { MenuItem, TableCell, TextField } from '@mui/material';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { CalfSex, TroopSexes } from '../useTroopSexes';
import TroopDisabledCell from './TroopDisabledCell';
import { type CategoryOption, fixedSexLabel, parseOptionalNumber } from './troopGridHelpers';

interface TroopSexCellsProps {
	/** Category selected for this row, if any. */
	category?: CategoryOption;
	/** Numeric head count of this category line, used to display fixed sex totals when split columns are open. */
	lineHead: number | null;
	/** Whether this row is the sole `BOTH` (calf) category controlled by `useTroopSexes`. */
	isCalfRow: boolean;
	sexes: TroopSexes;
	/** Whether the `Machos` and `Hembras` columns are rendered in the grid. */
	showMixedSplit: boolean;
	/** Validation error on `male_count` or `female_count`. */
	sexError?: string;
	/** Mixed calves of several breeds: the split cells of the row's breed, shown instead of the line's. */
	breedSplitCells?: React.ReactNode;
}

const CALF_SEX_OPTIONS: { value: CalfSex; label: string }[] = [
	{ value: 'MIXED', label: 'Mixto' },
	{ value: 'M', label: 'Machos' },
	{ value: 'H', label: 'Hembras' }
];

/**
 * `Sexo` and conditional `Machos` / `Hembras` spreadsheet cells for a category row.
 * Non-calf rows render disabled grey cells showing their fixed sex; the sole calf row (`BOTH`)
 * lets the operator pick Mixto / Machos / Hembras and optionally declare the mixed split.
 */
export const TroopSexCells: React.FC<TroopSexCellsProps> = ({
	category,
	lineHead,
	isCalfRow,
	sexes,
	showMixedSplit,
	sexError,
	breedSplitCells
}) => {
	const { cellSx, inputSx } = useGridCellStyles();

	if (isCalfRow) {
		const splitDisabled = sexes.calves < 1;
		const splitDisabledTooltip = 'Indicá primero las cabezas de la categoría';

		return (
			<>
				<TableCell sx={{ ...cellSx, width: 106 }}>
					<TextField
						select
						fullWidth
						size="small"
						variant="outlined"
						value={sexes.calfSex}
						onChange={(e) => sexes.setCalfSex(e.target.value as CalfSex)}
						inputProps={{ 'aria-label': 'Sexo de los terneros' }}
						sx={inputSx}
					>
						{CALF_SEX_OPTIONS.map((option) => (
							<MenuItem
								key={option.value}
								value={option.value}
							>
								{option.label}
							</MenuItem>
						))}
					</TextField>
				</TableCell>

				{showMixedSplit && breedSplitCells}

				{showMixedSplit &&
					!breedSplitCells &&
					(splitDisabled ? (
						<>
							<TroopDisabledCell
								width={84}
								align="right"
								value="—"
								tooltip={splitDisabledTooltip}
								ariaLabel="Terneros machos"
								error={Boolean(sexError)}
							/>
							<TroopDisabledCell
								width={84}
								align="right"
								value="—"
								tooltip={splitDisabledTooltip}
								ariaLabel="Terneros hembras"
								error={Boolean(sexError)}
							/>
						</>
					) : (
						<>
							<TableCell sx={{ ...cellSx, width: 84 }}>
								<TextField
									fullWidth
									size="small"
									variant="outlined"
									type="number"
									placeholder="Opcional"
									value={sexes.calfMales ?? ''}
									error={Boolean(sexError)}
									onChange={(e) => sexes.setCalfMales(parseOptionalNumber(e.target.value))}
									inputProps={{
										min: 0,
										max: sexes.calves,
										'aria-label': 'Terneros machos',
										style: { textAlign: 'right' }
									}}
									sx={inputSx}
								/>
							</TableCell>
							<TableCell sx={{ ...cellSx, width: 84 }}>
								<TextField
									fullWidth
									size="small"
									variant="outlined"
									type="number"
									placeholder="Opcional"
									value={sexes.calfFemales ?? ''}
									error={Boolean(sexError)}
									onChange={(e) => sexes.setCalfFemales(parseOptionalNumber(e.target.value))}
									inputProps={{
										min: 0,
										max: sexes.calves,
										'aria-label': 'Terneros hembras',
										style: { textAlign: 'right' }
									}}
									sx={inputSx}
								/>
							</TableCell>
						</>
					))}
			</>
		);
	}

	const isMultipleBoth = category?.sex === 'BOTH';
	const sexDisplay = isMultipleBoth ? 'Ambos' : fixedSexLabel(category?.sex);
	const sexTooltip = isMultipleBoth
		? 'Hay más de una categoría de ambos sexos'
		: category
			? 'Lo fija la categoría'
			: 'Elegí la categoría para definir el sexo';

	const fixedMalesValue = category?.sex === 'M' && lineHead != null ? String(lineHead) : '—';
	const fixedFemalesValue = category?.sex === 'H' && lineHead != null ? String(lineHead) : '—';

	return (
		<>
			<TroopDisabledCell
				width={106}
				value={sexDisplay}
				tooltip={sexTooltip}
			/>
			{showMixedSplit && (
				<>
					<TroopDisabledCell
						width={84}
						align="right"
						value={fixedMalesValue}
						tooltip={sexTooltip}
					/>
					<TroopDisabledCell
						width={84}
						align="right"
						value={fixedFemalesValue}
						tooltip={sexTooltip}
					/>
				</>
			)}
		</>
	);
};

export default TroopSexCells;

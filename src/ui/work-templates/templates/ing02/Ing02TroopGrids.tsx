import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { ING02_BREED_LINES, ING02_CATEGORY_LINES, type Ing02SheetModel } from './ing02SheetModel';
import { boxes, GridHint, GridTitle, gridSx, headRowSx, mutedCellSx, valueCellSx } from './ing02SheetParts';

const CALF_BOXES = [
	{ key: 'M', label: 'M' },
	{ key: 'H', label: 'H' },
	{ key: 'MIXED', label: 'Mixto' }
];

const right = { textAlign: 'right' } as const;
const center = { textAlign: 'center' } as const;

/**
 * What was bought, in two grids tied by N°: one line per category with its head and sex (only a
 * Ternero marks M, H or Mixto; the others fix theirs), and one line per breed with the category it
 * belongs to. The columns are the same blank or printed from an order, so the paper and the reading
 * keep one shape. Printed, a breed alone in its category carries no letter ("—"), as on the ING-03.
 */
export const Ing02TroopGrids: React.FC<{ model: Ing02SheetModel | null }> = ({ model }) => {
	const blank = model === null;

	return (
		<>
			<Table sx={gridSx}>
				<TableHead>
					<GridTitle colSpan={6}>Tropa comprada · categorías y sexo</GridTitle>
					{blank && (
						<GridHint colSpan={6}>
							<strong>Ternero:</strong> marcar M, H o Mixto (en Mixto, Machos y Hembras son opcionales). Las demás categorías fijan su
							sexo solas.
						</GridHint>
					)}
					<TableRow sx={headRowSx}>
						<TableCell sx={{ width: '7%', ...center }}>N°</TableCell>
						<TableCell sx={{ width: '32%' }}>Categoría</TableCell>
						<TableCell sx={{ width: '11%', ...right }}>Cabezas</TableCell>
						<TableCell sx={{ width: '28%' }}>Sexo (sólo Ternero)</TableCell>
						<TableCell sx={{ width: '11%', ...right }}>Machos (opc.)</TableCell>
						<TableCell sx={{ width: '11%', ...right }}>Hembras (opc.)</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{blank
						? Array.from({ length: ING02_CATEGORY_LINES }, (_, i) => (
								<TableRow key={i}>
									<TableCell sx={{ ...center, ...valueCellSx }}>{i + 1}</TableCell>
									<TableCell />
									<TableCell />
									<TableCell sx={{ ...valueCellSx, fontSize: '0.66rem !important' }}>{boxes(CALF_BOXES, null)}</TableCell>
									<TableCell />
									<TableCell />
								</TableRow>
							))
						: model.categories.map((line) => (
								<TableRow key={line.position}>
									<TableCell sx={{ ...center, ...valueCellSx }}>{line.position}</TableCell>
									<TableCell sx={{ fontWeight: 700 }}>{line.name}</TableCell>
									<TableCell sx={{ ...right, ...valueCellSx }}>{line.heads ?? '—'}</TableCell>
									{line.calfSex ? (
										<TableCell sx={{ ...valueCellSx, fontSize: '0.66rem !important' }}>{boxes(CALF_BOXES, line.calfSex)}</TableCell>
									) : (
										<TableCell sx={mutedCellSx}>{line.fixedSex} (fijo)</TableCell>
									)}
									<TableCell sx={{ ...right, ...valueCellSx, ...(line.splitMuted ? mutedCellSx : {}) }}>{line.males ?? '—'}</TableCell>
									<TableCell sx={{ ...right, ...valueCellSx, ...(line.splitMuted ? mutedCellSx : {}) }}>{line.females ?? '—'}</TableCell>
								</TableRow>
							))}
					{!blank && (
						<TableRow sx={{ backgroundColor: '#f7f7f7' }}>
							<TableCell colSpan={2} sx={{ fontWeight: 900, textTransform: 'uppercase', fontSize: '0.58rem !important' }}>
								Total tropa
							</TableCell>
							<TableCell sx={{ ...right, ...valueCellSx, fontWeight: 900 }}>{model.totalHeads}</TableCell>
							<TableCell colSpan={3} sx={{ fontWeight: 700 }}>
								{model.sexSummary}
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>

			<Table sx={gridSx}>
				<TableHead>
					<GridTitle colSpan={5}>Razas por categoría</GridTitle>
					{blank && (
						<GridHint colSpan={5}>
							<strong>Cat. N°:</strong> el número de arriba (1 a 4); con una sola categoría puede quedar vacío. <strong>Cab. raza:</strong>{' '}
							opcional, sólo con dos o más razas en la categoría.
						</GridHint>
					)}
					<TableRow sx={headRowSx}>
						<TableCell sx={{ width: '8%', ...center }}>Letra</TableCell>
						<TableCell sx={{ width: '20%', ...(blank ? center : {}) }}>Cat. N°</TableCell>
						<TableCell sx={{ width: '32%' }}>Raza</TableCell>
						<TableCell sx={{ width: '24%' }}>Pelaje</TableCell>
						<TableCell sx={{ width: '16%', ...right }}>Cab. raza (opc.)</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{blank
						? Array.from({ length: ING02_BREED_LINES }, (_, i) => (
								<TableRow key={i}>
									<TableCell sx={{ ...center, ...valueCellSx }}>{String.fromCharCode(65 + i)}</TableCell>
									<TableCell />
									<TableCell />
									<TableCell />
									<TableCell />
								</TableRow>
							))
						: model.breeds.map((line, i) => (
								<TableRow key={i}>
									<TableCell sx={{ ...center, ...valueCellSx, ...(line.letter ? {} : mutedCellSx) }}>{line.letter ?? '—'}</TableCell>
									<TableCell sx={{ fontWeight: 700, ...(line.wholeTroop ? mutedCellSx : {}) }}>{line.category}</TableCell>
									<TableCell sx={{ fontWeight: 700 }}>{line.breed}</TableCell>
									<TableCell sx={{ fontWeight: 700 }}>{line.color ?? '—'}</TableCell>
									<TableCell sx={{ ...right, ...valueCellSx, ...(line.heads == null ? mutedCellSx : {}) }}>{line.heads ?? '—'}</TableCell>
								</TableRow>
							))}
				</TableBody>
			</Table>
		</>
	);
};

export default Ing02TroopGrids;

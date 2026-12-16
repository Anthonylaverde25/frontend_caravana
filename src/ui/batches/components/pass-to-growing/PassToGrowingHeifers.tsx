import { useState } from 'react';
import {
	Box,
	Button,
	Checkbox,
	FormControlLabel,
	FormHelperText,
	Stack,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	Typography
} from '@mui/material';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import SheetGridTagCell from '@/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';

interface PassToGrowingHeifersProps {
	heifers: Caravan[];
	leftOut: ReadonlySet<number>;
	onChange: (leftOut: Set<number>) => void;
	error?: string;
}

/** «Vaquillonas que pasan»: all of them, or the ones ticked in the sheet. */
export default function PassToGrowingHeifers({ heifers, leftOut, onChange, error }: PassToGrowingHeifersProps) {
	const [choosing, setChoosing] = useState(false);
	const { cellSx, headSx, textCellSx, zebraBg, selectedBg } = useGridCellStyles();
	const chosen = heifers.length - leftOut.size;

	const toggle = (id: number, on: boolean) => {
		const next = new Set(leftOut);

		if (on) next.delete(id);
		else next.add(id);

		onChange(next);
	};

	return (
		<Box>
			<Stack
				direction="row"
				alignItems="center"
				justifyContent="space-between"
			>
				<FormControlLabel
					control={
						<Checkbox
							size="small"
							checked={chosen === heifers.length}
							indeterminate={chosen > 0 && chosen < heifers.length}
							onChange={(e) => onChange(e.target.checked ? new Set() : new Set(heifers.map((h) => h.id!)))}
						/>
					}
					label={
						<Typography sx={{ fontSize: '0.875rem' }}>
							{chosen === heifers.length ? `Todas (${heifers.length})` : `${chosen} de ${heifers.length}`}
						</Typography>
					}
				/>
				<Button
					size="small"
					onClick={() => setChoosing((prev) => !prev)}
					sx={{ textTransform: 'none', fontWeight: 600 }}
				>
					{choosing ? 'Ocultar la lista' : 'Elegir cuáles'}
				</Button>
			</Stack>
			{choosing && (
				<SheetGrid
					minWidth={380}
					maxHeight={240}
				>
					<TableHead>
						<TableRow>
							<TableCell sx={{ ...headSx, width: 44 }} />
							<TableCell sx={headSx}>Caravana</TableCell>
							<TableCell sx={{ ...headSx, width: 110 }}>Peso (kg)</TableCell>
						</TableRow>
					</TableHead>
					<TableBody>
						{heifers.map((heifer, index) => {
							const on = !leftOut.has(heifer.id!);

							return (
								<TableRow
									key={heifer.id}
									sx={{ bgcolor: on ? selectedBg : index % 2 === 1 ? zebraBg : undefined }}
								>
									<TableCell
										align="center"
										sx={cellSx}
									>
										<Checkbox
											size="small"
											checked={on}
											onChange={(e) => toggle(heifer.id!, e.target.checked)}
										/>
									</TableCell>
									<SheetGridTagCell
										tag={heifer.identification ?? heifer.label}
										caption={heifer.category_name ?? undefined}
									/>
									<TableCell sx={textCellSx}>{heifer.current_weight ?? heifer.entry_weight ?? 'Sin peso'}</TableCell>
								</TableRow>
							);
						})}
					</TableBody>
				</SheetGrid>
			)}
			{error && <FormHelperText error>{error}</FormHelperText>}
		</Box>
	);
}

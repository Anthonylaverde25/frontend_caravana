import React from 'react';
import { TableBody, TableCell, TableHead, TableRow, TextField } from '@mui/material';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import SheetGridTagCell from '@/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { PendingWeaningWeight } from '@/features/weaning-orders/types';
import { formatDate } from '../weaningOrderFormat';

interface LateWeaningWeightsGridProps {
	calves: PendingWeaningWeight[];
	weights: Record<number, string>;
	onChange: (caravanId: number, weight: string) => void;
	/** A calf whose weight the server refused. */
	errorOf: (caravanId: number) => string | undefined;
}

const sexLabel = (sex: string | null) => (sex === 'M' ? 'Macho' : sex === 'H' ? 'Hembra' : '—');

/** One row per calf weaned without being weighed: its tag, when it was weaned, until when, and its weight. */
export const LateWeaningWeightsGrid: React.FC<LateWeaningWeightsGridProps> = ({
	calves,
	weights,
	onChange,
	errorOf
}) => {
	const { cellSx, inputSx, headSx, indexSx, textCellSx, zebraBg, errorRing } = useGridCellStyles();

	return (
		<SheetGrid
			minWidth={640}
			maxHeight={420}
		>
			<TableHead>
				<TableRow>
					<TableCell
						align="center"
						sx={{ ...headSx, width: 44 }}
					>
						#
					</TableCell>
					<TableCell sx={{ ...headSx, minWidth: 150 }}>Caravana</TableCell>
					<TableCell sx={{ ...headSx, width: 90 }}>Sexo</TableCell>
					<TableCell sx={{ ...headSx, width: 110 }}>Destetada</TableCell>
					<TableCell sx={{ ...headSx, width: 110 }}>Pesar hasta</TableCell>
					<TableCell sx={{ ...headSx, width: 120 }}>Peso (kg)</TableCell>
					<TableCell sx={{ ...headSx, width: 48 }} />
				</TableRow>
			</TableHead>
			<TableBody>
				{calves.map((calf, index) => {
					const error = errorOf(calf.caravan_id);

					return (
						<TableRow
							key={calf.caravan_id}
							sx={{ '&:nth-of-type(even)': { bgcolor: zebraBg } }}
						>
							<TableCell
								align="center"
								sx={indexSx}
							>
								{index + 1}
							</TableCell>
							<SheetGridTagCell
								tag={calf.identification}
								caption={calf.order_code}
								error={Boolean(error)}
							/>
							<TableCell sx={textCellSx}>{sexLabel(calf.sex)}</TableCell>
							<TableCell sx={textCellSx}>{formatDate(calf.weaned_on)}</TableCell>
							<TableCell
								sx={{ ...textCellSx, color: calf.days_left <= 5 ? 'warning.dark' : 'text.secondary' }}
							>
								{formatDate(calf.weigh_by)}
							</TableCell>
							<TableCell sx={{ ...cellSx, ...inputSx, ...(error ? errorRing : {}) }}>
								<TextField
									size="small"
									fullWidth
									value={weights[calf.caravan_id] ?? ''}
									onChange={(e) => onChange(calf.caravan_id, e.target.value)}
									inputProps={{
										inputMode: 'decimal',
										'aria-label': `Peso de destete de ${calf.identification}`
									}}
								/>
							</TableCell>
							<SheetGridStatusCell error={error} />
						</TableRow>
					);
				})}
			</TableBody>
		</SheetGrid>
	);
};

export default LateWeaningWeightsGrid;

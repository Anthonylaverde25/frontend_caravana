import React from 'react';
import { TableBody, TableCell, TableHead, TableRow, TextField } from '@mui/material';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import SheetGridTagCell from '@/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { PendingMilestoneCalf } from '@/features/milestone-weighings/types';
import MilestoneStageChip from './MilestoneStageChip';
import { eventLabel, formatDay, weightLabel } from './milestoneWeighingFormat';

interface MilestoneWeightsGridProps {
	calves: PendingMilestoneCalf[];
	weights: Record<number, string>;
	onChange: (caravanId: number, weight: string) => void;
	/** A calf whose weight the server refused. */
	errorOf: (caravanId: number) => string | undefined;
}

const sexLabel = (sex: string | null) => (sex === 'M' ? 'Macho' : sex === 'H' ? 'Hembra' : '—');

/**
 * One row per calf born or weaned without weight: its tag, the event, the days gone, its stage in
 * the scale, until when, and its weight.
 */
export const MilestoneWeightsGrid: React.FC<MilestoneWeightsGridProps> = ({ calves, weights, onChange, errorOf }) => {
	const { cellSx, inputSx, headSx, indexSx, textCellSx, zebraBg, errorRing } = useGridCellStyles();

	return (
		<SheetGrid
			minWidth={820}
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
					<TableCell sx={{ ...headSx, width: 100 }}>Peso</TableCell>
					<TableCell sx={{ ...headSx, width: 110 }}>Evento</TableCell>
					<TableCell sx={{ ...headSx, width: 60 }}>Días</TableCell>
					<TableCell sx={{ ...headSx, width: 120 }}>Etapa</TableCell>
					<TableCell sx={{ ...headSx, width: 110 }}>Cuenta hasta</TableCell>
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
								caption={calf.order_code ?? undefined}
								error={Boolean(error)}
							/>
							<TableCell sx={textCellSx}>{sexLabel(calf.sex)}</TableCell>
							<TableCell sx={textCellSx}>{calf.milestone === 'BIRTH' ? 'Al nacer' : 'Destete'}</TableCell>
							<TableCell sx={{ ...textCellSx, color: 'text.secondary' }}>
								{eventLabel(calf.milestone)} {formatDay(calf.event_date).slice(0, 5)}
							</TableCell>
							<TableCell sx={textCellSx}>{calf.elapsed_days}</TableCell>
							<TableCell sx={textCellSx}>
								<MilestoneStageChip stage={calf.stage} />
							</TableCell>
							<TableCell sx={{ ...textCellSx, color: 'text.secondary' }}>
								{formatDay(calf.weigh_by)}
							</TableCell>
							<TableCell sx={{ ...cellSx, ...inputSx, ...(error ? errorRing : {}) }}>
								<TextField
									size="small"
									fullWidth
									value={weights[calf.caravan_id] ?? ''}
									onChange={(e) => onChange(calf.caravan_id, e.target.value)}
									inputProps={{
										inputMode: 'decimal',
										'aria-label': `${weightLabel(calf.milestone)} de ${calf.identification}`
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

export default MilestoneWeightsGrid;

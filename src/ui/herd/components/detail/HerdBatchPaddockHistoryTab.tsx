import { useState } from 'react';
import { Box, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from 'src/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { Permission } from '@/core/access/permissions';
import { daysLabel, formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { useCan } from '@/features/access/useCan';
import { useBatchPaddockHistory } from '@/features/paddocks/hooks/usePaddockOccupancy';
import MoveBatchToPaddockDialog from '@/ui/paddocks/components/move/MoveBatchToPaddockDialog';
import HerdBatchSection, { HerdBatchSectionAction } from './summary/HerdBatchSection';

interface HerdBatchPaddockHistoryTabProps {
	batch: Batch;
}

/** "Potreros": every paddock the batch went through, newest first, with how it entered and left. */
export function HerdBatchPaddockHistoryTab({ batch }: HerdBatchPaddockHistoryTabProps) {
	const { data: stays = [], isLoading } = useBatchPaddockHistory(batch.id);
	const canMove = useCan()(Permission.HERD_BATCHES_WRITE);
	const [moving, setMoving] = useState(false);
	const { headSx, indexSx, textCellSx } = useGridCellStyles();

	return (
		<Box sx={{ flex: 1, bgcolor: 'background.paper' }}>
			<HerdBatchSection
				title="Potreros"
				actions={canMove ? <HerdBatchSectionAction label="Cambiar de potrero" onClick={() => setMoving(true)} /> : undefined}
			>
				{!isLoading && (
					<SheetGrid minWidth={640}>
						<TableHead>
							<TableRow>
								<TableCell sx={indexSx}>#</TableCell>
								<TableCell sx={headSx}>Potrero</TableCell>
								<TableCell sx={{ ...headSx, width: 110 }}>Entró</TableCell>
								<TableCell sx={{ ...headSx, width: 110 }}>Salió</TableCell>
								<TableCell sx={{ ...headSx, width: 90 }} align="right">Días</TableCell>
								<TableCell sx={{ ...headSx, width: 200 }}>Cómo</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{stays.length === 0 && <SheetGridEmptyRow colSpan={6}>Este lote todavía no estuvo en ningún potrero.</SheetGridEmptyRow>}
							{stays.map((s, index) => (
								<TableRow key={s.id} hover>
									<TableCell sx={indexSx}>{index + 1}</TableCell>
									<TableCell sx={{ ...textCellSx, fontWeight: 600 }}>{s.paddockName}</TableCell>
									<TableCell sx={textCellSx}>{formatDate(s.enteredOn)}</TableCell>
									<TableCell sx={textCellSx}>{s.isCurrent ? 'Está ahora' : formatDate(s.leftOn)}</TableCell>
									<TableCell sx={textCellSx} align="right">{daysLabel(s.days)}</TableCell>
									<TableCell sx={{ ...textCellSx, color: 'text.secondary' }}>
										{s.exitSourceLabel ? `${s.sourceLabel} · ${s.exitSourceLabel}` : s.sourceLabel}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</SheetGrid>
				)}
			</HerdBatchSection>
			{canMove && (
				<MoveBatchToPaddockDialog open={moving} onClose={() => setMoving(false)} batch={{ id: batch.id, name: batch.name, currentPaddock: batch.current_paddock }} />
			)}
		</Box>
	);
}

export default HerdBatchPaddockHistoryTab;

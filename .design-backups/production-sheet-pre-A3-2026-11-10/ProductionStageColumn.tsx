import { Box, Typography, alpha } from '@mui/material';
import { motion } from 'motion/react';
import { useDroppable } from '@dnd-kit/core';
import type { ActivityBatch } from '@/core/activities/domain/entities/Activity';
import DraggableBatchRow from './DraggableBatchRow';
import ProductionStageHeader from './ProductionStageHeader';
import { stageDroppableId, type ProductionStage, type StageDropData } from './batchDropRules';
import { BATCH_SHEET_COLUMNS } from './sheetColumns';

/** Whether this column takes the batch being dragged: no drag going on, it does, or it does not. */
export type StageDropState = 'idle' | 'open' | 'closed';

interface ProductionStageColumnProps {
	stage: ProductionStage;
	dropState: StageDropState;
	onOpenMenu: (event: React.MouseEvent<HTMLElement>, batch: ActivityBatch, stage: ProductionStage) => void;
	onTransferActivity: (batch: ActivityBatch) => void;
	onOpenMovementSheet: (stage: ProductionStage) => void;
}

const COLUMN_LABELS = ['', 'LOTE / GRANJA', 'CABEZAS', 'PESO PROMEDIO', 'MOVER'];
/** The sheet always shows at least this many lines, as the paper sheet does. */
const MIN_LINES = 8;

const stageColumnVariants = {
	hidden: { y: 20, opacity: 0 },
	show: { y: 0, opacity: 1 }
};

/**
 * One stage of the production sheet and, while a batch is dragged, a drop zone. A closed column
 * (the batch's own stage, INTERNAL) is dimmed; an open one under the pointer is outlined in the
 * stage color and says where the batch will go.
 */
export default function ProductionStageColumn({
	stage,
	dropState,
	onOpenMenu,
	onTransferActivity,
	onOpenMovementSheet
}: ProductionStageColumnProps) {
	const data: StageDropData = { stage };
	const { setNodeRef, isOver } = useDroppable({
		id: stageDroppableId(stage.id),
		data,
		disabled: dropState === 'closed'
	});
	const batches = stage.batches ?? [];
	const totalHead = batches.reduce((acc, b) => acc + b.count + (b.pendingIdentificationCount ?? 0), 0);
	const isTarget = dropState === 'open' && isOver;

	return (
		<Box
			ref={setNodeRef}
			component={motion.div}
			variants={stageColumnVariants}
			sx={{
				position: 'relative',
				bgcolor: 'white',
				borderRadius: '4px',
				border: '1px solid #c6c6c6',
				display: 'flex',
				flexDirection: 'column',
				overflow: 'hidden',
				minHeight: 500,
				boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
				// motion owns the inline opacity of the column, so dimming goes through filter.
				filter: dropState === 'closed' ? 'grayscale(1) opacity(0.45)' : 'none',
				transition: 'filter 0.15s'
			}}
		>
			<ProductionStageHeader
				stage={stage}
				onOpenMovementSheet={onOpenMovementSheet}
			/>

			<Box sx={{ flexGrow: 1, overflowX: 'auto' }}>
				<Box sx={{ minWidth: 374 }}>
					<Box
						sx={{
							display: 'grid',
							gridTemplateColumns: BATCH_SHEET_COLUMNS,
							bgcolor: '#f8f9fa',
							borderBottom: '1px solid #c6c6c6'
						}}
					>
						{COLUMN_LABELS.map((col, i) => (
							<Box
								key={col || `grip-${i}`}
								sx={{
									p: col ? 1 : 0,
									borderRight: '1px solid #e0e0e0',
									'&:last-child': { borderRight: 0 },
									display: 'flex',
									justifyContent: col === 'LOTE / GRANJA' ? 'flex-start' : 'center'
								}}
							>
								<Typography
									variant="caption"
									sx={{ fontWeight: 900, color: '#777', fontSize: '0.65rem' }}
								>
									{col}
								</Typography>
							</Box>
						))}
					</Box>

					{batches.map((batch) => (
						<DraggableBatchRow
							key={batch.id}
							batch={batch}
							stage={stage}
							onOpenMenu={(e, b) => onOpenMenu(e, b, stage)}
							onTransferActivity={onTransferActivity}
						/>
					))}

					{Array.from({ length: Math.max(0, MIN_LINES - batches.length) }).map((_, i) => (
						<Box
							key={`empty-${i}`}
							sx={{
								display: 'grid',
								gridTemplateColumns: BATCH_SHEET_COLUMNS,
								borderBottom: '1px solid #f0f0f0',
								height: 40
							}}
						>
							<Box sx={{ borderRight: '1px solid #f0f0f0' }} />
							<Box sx={{ borderRight: '1px solid #f0f0f0' }} />
							<Box sx={{ borderRight: '1px solid #f0f0f0' }} />
							<Box sx={{ borderRight: '1px solid #f0f0f0' }} />
							<Box />
						</Box>
					))}
				</Box>
			</Box>

			<Box
				sx={{
					p: 1,
					bgcolor: '#f8f9fa',
					borderTop: '1px solid #c6c6c6',
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center'
				}}
			>
				<Typography
					variant="caption"
					sx={{ fontWeight: 900, color: '#555', fontSize: '0.65rem' }}
				>
					TOTAL {stage.name.toUpperCase()}
				</Typography>
				<Typography
					variant="caption"
					sx={{ fontWeight: 900, color: stage.color, fontSize: '0.75rem' }}
				>
					{totalHead} Cabezas
				</Typography>
			</Box>

			{isTarget && (
				<Box
					aria-hidden
					sx={{
						position: 'absolute',
						inset: 0,
						pointerEvents: 'none',
						border: `2px dashed ${stage.color}`,
						borderRadius: '4px',
						bgcolor: alpha(stage.color, 0.06),
						display: 'flex',
						alignItems: 'flex-start',
						justifyContent: 'center',
						pt: 9
					}}
				>
					<Typography
						sx={{
							px: 1.5,
							py: 0.5,
							borderRadius: '4px',
							bgcolor: stage.color,
							color: 'white',
							fontSize: '0.75rem',
							fontWeight: 900,
							letterSpacing: 0.5,
							boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
						}}
					>
						Soltar en {stage.name.toUpperCase()}
					</Typography>
				</Box>
			)}
		</Box>
	);
}

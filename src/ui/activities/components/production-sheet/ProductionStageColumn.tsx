import { Box, Typography, alpha } from '@mui/material';
import { motion } from 'motion/react';
import { useDroppable } from '@dnd-kit/core';
import type { ActivityBatch } from '@/core/activities/domain/entities/Activity';
import DraggableBatchRow from './DraggableBatchRow';
import ProductionStageHeader from './ProductionStageHeader';
import { isProductiveStage, stageDroppableId, type ProductionStage, type StageDropData } from './batchDropRules';

/** Whether this column takes the batch being dragged: no drag going on, it does, or it does not. */
export type StageDropState = 'idle' | 'open' | 'closed';

interface ProductionStageColumnProps {
	stage: ProductionStage;
	dropState: StageDropState;
	/** Whether the company has more than one farm, so each batch says which one it is on. */
	showFarm: boolean;
	onOpenMenu: (event: React.MouseEvent<HTMLElement>, batch: ActivityBatch, stage: ProductionStage) => void;
	onTransferActivity: (batch: ActivityBatch) => void;
}

const stageColumnVariants = {
	hidden: { y: 20, opacity: 0 },
	show: { y: 0, opacity: 1 }
};

/**
 * One stage of the production sheet and, while a batch is dragged, a drop zone. A closed column
 * (the batch's own stage, INTERNAL) is dimmed; an open one under the pointer is outlined in the
 * stage color and says where the batch will go. The dashed hint at the foot tells, before any
 * drag, that batches move between stages this way.
 */
export default function ProductionStageColumn({
	stage,
	dropState,
	showFarm,
	onOpenMenu,
	onTransferActivity
}: ProductionStageColumnProps) {
	const data: StageDropData = { stage };
	const { setNodeRef, isOver } = useDroppable({
		id: stageDroppableId(stage.id),
		data,
		disabled: dropState === 'closed'
	});
	const batches = stage.batches ?? [];
	const isTarget = dropState === 'open' && isOver;

	return (
		<Box
			ref={setNodeRef}
			component={motion.div}
			variants={stageColumnVariants}
			sx={{
				position: 'relative',
				alignSelf: 'start',
				bgcolor: 'background.paper',
				borderRadius: '12px',
				border: 1,
				borderColor: 'divider',
				display: 'flex',
				flexDirection: 'column',
				overflow: 'hidden',
				boxShadow: '0 1px 3px rgba(16,24,40,0.06), 0 1px 2px rgba(16,24,40,0.04)',
				// motion owns the inline opacity of the column, so dimming goes through filter.
				filter: dropState === 'closed' ? 'grayscale(1) opacity(0.45)' : 'none',
				transition: 'filter 0.15s'
			}}
		>
			<ProductionStageHeader stage={stage} />

			<Box>
				{batches.map((batch) => (
					<DraggableBatchRow
						key={batch.id}
						batch={batch}
						stage={stage}
						showFarm={showFarm}
						onOpenMenu={(e, b) => onOpenMenu(e, b, stage)}
						onTransferActivity={onTransferActivity}
					/>
				))}
			</Box>

			{isProductiveStage(stage) && (
				<Typography
					sx={{
						m: 1.5,
						p: 1.5,
						border: '1.5px dashed',
						borderColor: 'divider',
						borderRadius: '8px',
						fontSize: '0.75rem',
						color: 'text.secondary',
						textAlign: 'center'
					}}
				>
					{batches.length > 0
						? `Arrastrá un lote acá para pasarlo a ${stage.name}`
						: `Sin lotes. Arrastrá uno acá para pasarlo a ${stage.name}`}
				</Typography>
			)}

			{isTarget && (
				<Box
					aria-hidden
					sx={{
						position: 'absolute',
						inset: 0,
						pointerEvents: 'none',
						border: `2px dashed ${stage.color}`,
						borderRadius: '12px',
						bgcolor: alpha(stage.color, 0.06),
						display: 'flex',
						alignItems: 'flex-start',
						justifyContent: 'center',
						pt: 18
					}}
				>
					<Typography
						sx={{
							px: 1.5,
							py: 0.5,
							borderRadius: '6px',
							bgcolor: stage.color,
							color: 'common.white',
							fontSize: '0.8rem',
							fontWeight: 700,
							boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
						}}
					>
						Soltar en {stage.name}
					</Typography>
				</Box>
			)}
		</Box>
	);
}

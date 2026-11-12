import { Box, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useDraggable } from '@dnd-kit/core';
import type { ActivityBatch } from '@/core/activities/domain/entities/Activity';
import BatchSheetRow from './BatchSheetRow';
import { batchDraggableId, dragBlockReason, type BatchDragData, type ProductionStage } from './batchDropRules';
import { declaresManagementSystem } from './managementSystem';

interface DraggableBatchRowProps {
	batch: ActivityBatch;
	stage: ProductionStage;
	showFarm: boolean;
	onOpenMenu: (event: React.MouseEvent<HTMLElement>, batch: ActivityBatch) => void;
	onTransferActivity: (batch: ActivityBatch) => void;
}

/**
 * A batch row that can be dragged to another stage column. Only the grip starts the drag, so the
 * row's buttons keep working with a plain click and a finger on the rest of the row still scrolls.
 * The row stays in place: the card that moves is the drag overlay.
 */
export default function DraggableBatchRow({
	batch,
	stage,
	showFarm,
	onOpenMenu,
	onTransferActivity
}: DraggableBatchRowProps) {
	const blockReason = dragBlockReason(batch);
	const data: BatchDragData = { batch, stage };
	const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({
		id: batchDraggableId(batch.id),
		data,
		disabled: blockReason !== null
	});

	const handle = (
		<Tooltip
			title={blockReason ?? 'Arrastrar a otra actividad'}
			placement="left"
			disableInteractive
		>
			<Box
				ref={setActivatorNodeRef}
				{...attributes}
				{...listeners}
				aria-label={blockReason ?? `Arrastrar ${batch.name} a otra actividad`}
				sx={{
					height: 56,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					borderRadius: '4px',
					color: blockReason ? 'action.disabled' : 'text.disabled',
					cursor: blockReason ? 'not-allowed' : 'grab',
					// The grip is the only drag surface: touch there drags, never scrolls.
					touchAction: 'none',
					'&:hover': { color: blockReason ? 'action.disabled' : 'text.secondary' },
					'&:focus-visible': { outline: `2px solid ${stage.color}`, outlineOffset: -2 }
				}}
			>
				<FuseSvgIcon size={18}>material-outline:drag_indicator</FuseSvgIcon>
			</Box>
		</Tooltip>
	);

	return (
		<Box
			ref={setNodeRef}
			sx={{ opacity: isDragging ? 0.35 : 1, transition: 'opacity 0.15s' }}
		>
			<BatchSheetRow
				batch={batch}
				stageColor={stage.color}
				showManagementSystem={declaresManagementSystem(batch)}
				showFarm={showFarm}
				onOpenMenu={onOpenMenu}
				onTransferActivity={onTransferActivity}
				dragHandle={handle}
			/>
		</Box>
	);
}


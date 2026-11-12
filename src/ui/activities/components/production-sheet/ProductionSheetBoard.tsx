import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Box } from '@mui/material';
import { motion } from 'motion/react';
import {
	DndContext,
	DragOverlay,
	KeyboardSensor,
	MouseSensor,
	TouchSensor,
	pointerWithin,
	rectIntersection,
	useSensor,
	useSensors,
	type Announcements,
	type CollisionDetection,
	type DragEndEvent,
	type DragStartEvent
} from '@dnd-kit/core';
import type { ActivityBatch } from '@/core/activities/domain/entities/Activity';
import BatchDragPreview from './BatchDragPreview';
import ProductionStageColumn, { type StageDropState } from './ProductionStageColumn';
import { canDropOn, type BatchDragData, type ProductionStage, type StageDropData } from './batchDropRules';
import { stageKeyboardCoordinates } from './stageKeyboardCoordinates';

interface ProductionSheetBoardProps {
	stages: ProductionStage[];
	/** Whether the company has more than one farm, so each batch says which one it is on. */
	showFarm: boolean;
	onOpenMenu: (event: React.MouseEvent<HTMLElement>, batch: ActivityBatch, stage: ProductionStage) => void;
	onTransferActivity: (batch: ActivityBatch) => void;
	/** A batch was dropped on another stage it may go to. Nothing is moved here. */
	onBatchDrop: (batch: ActivityBatch, source: ProductionStage, target: ProductionStage) => void;
}

const boardVariants = {
	hidden: { opacity: 0 },
	show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

/** The pointer decides the column; the keyboard has no pointer, so it falls back to overlap. */
const pointerFirst: CollisionDetection = (args) => {
	const hits = pointerWithin(args);
	return hits.length > 0 ? hits : rectIntersection(args);
};

const dragOf = (data: unknown) => (data as BatchDragData | undefined) ?? null;
const dropOf = (data: unknown) => (data as StageDropData | undefined)?.stage ?? null;

const announcements: Announcements = {
	onDragStart: ({ active }) => `Arrastrando el lote ${dragOf(active.data.current)?.batch.name ?? ''}.`,
	onDragOver: ({ over }) =>
		over ? `Sobre la actividad ${dropOf(over.data.current)?.name ?? ''}.` : 'Fuera de las actividades.',
	onDragEnd: ({ active, over }) =>
		over
			? `Lote ${dragOf(active.data.current)?.batch.name ?? ''} soltado en ${dropOf(over.data.current)?.name ?? ''}.`
			: 'Arrastre cancelado.',
	onDragCancel: () => 'Arrastre cancelado.'
};

/**
 * The grid of stage columns, with batches draggable from one stage to another. The drag only
 * reports where a batch was dropped: a batch never changes activity, its animals are transferred.
 *
 * Mouse starts after 8 px, so the row buttons keep their click; touch after a 250 ms press, so a
 * swipe still scrolls; the keyboard picks the grip with Tab and moves with Space and the arrows.
 */
export default function ProductionSheetBoard({
	stages,
	showFarm,
	onOpenMenu,
	onTransferActivity,
	onBatchDrop
}: ProductionSheetBoardProps) {
	const [active, setActive] = useState<BatchDragData | null>(null);
	const sensors = useSensors(
		useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
		useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } }),
		useSensor(KeyboardSensor, { coordinateGetter: stageKeyboardCoordinates })
	);

	const dropStateOf = (stage: ProductionStage): StageDropState =>
		!active ? 'idle' : canDropOn(active.stage, stage) ? 'open' : 'closed';

	const handleDragStart = ({ active: started }: DragStartEvent) => setActive(dragOf(started.data.current));

	const handleDragEnd = ({ active: ended, over }: DragEndEvent) => {
		setActive(null);
		const drag = dragOf(ended.data.current);
		const target = over ? dropOf(over.data.current) : null;

		if (drag && target && canDropOn(drag.stage, target)) onBatchDrop(drag.batch, drag.stage, target);
	};

	return (
		<DndContext
			sensors={sensors}
			collisionDetection={pointerFirst}
			onDragStart={handleDragStart}
			onDragEnd={handleDragEnd}
			onDragCancel={() => setActive(null)}
			accessibility={{
				announcements,
				screenReaderInstructions: {
					draggable:
						'Para arrastrar el lote, presioná Espacio. Con las flechas pasás de una actividad a otra; Espacio suelta y Escape cancela.'
				}
			}}
		>
			<Box
				component={motion.div}
				variants={boardVariants}
				initial="hidden"
				animate="show"
				sx={{
					display: 'grid',
					gridTemplateColumns: { lg: 'repeat(3, 1fr)', md: 'repeat(2, 1fr)', xs: '1fr' },
					gap: 2.5,
					alignItems: 'start',
					flexGrow: 1
				}}
			>
				{stages.map((stage) => (
					<ProductionStageColumn
						key={stage.id}
						stage={stage}
						dropState={dropStateOf(stage)}
						showFarm={showFarm}
						onOpenMenu={onOpenMenu}
						onTransferActivity={onTransferActivity}
					/>
				))}
			</Box>

			{/* On body: the columns clip their content and motion leaves transforms on them. */}
			{createPortal(
				<DragOverlay zIndex={1600}>{active ? <BatchDragPreview {...active} /> : null}</DragOverlay>,
				document.body
			)}
		</DndContext>
	);
}

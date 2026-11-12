import type { Activity, ActivityBatch } from '@/core/activities/domain/entities/Activity';

/** An activity as the production sheet draws it: its batches already filtered, plus its look. */
export type ProductionStage = Activity & {
	icon: string;
	color: string;
	tag: string | null;
};

/** The activity that holds administrative batches (deaths, consumption, exits): never a production stage. */
const NON_PRODUCTIVE_ACTIVITY = 'INTERNAL';

/** What a dragged row carries: the batch and the stage it is shown in. */
export interface BatchDragData {
	batch: ActivityBatch;
	stage: ProductionStage;
}

/** What a stage column carries as a drop zone. */
export interface StageDropData {
	stage: ProductionStage;
}

export const batchDraggableId = (batchId: number) => `batch-${batchId}`;
export const stageDroppableId = (stageId: number) => `stage-${stageId}`;

/**
 * Why a batch cannot be dragged, or null when it can. A transfer moves tagged animals only, so a
 * batch with no caravans (empty, or holding only head still to identify) has nothing to move.
 */
export function dragBlockReason(batch: ActivityBatch): string | null {
	if (batch.count > 0) return null;

	if ((batch.pendingIdentificationCount ?? 0) > 0) {
		return 'Sus cabezas están por identificar: sólo se transfieren animales con caravana.';
	}

	return 'El lote no tiene animales para transferir.';
}

/** Whether batches can be dropped on this stage at all: an enabled, productive one. */
export function isProductiveStage(stage: ProductionStage): boolean {
	return stage.isEnabled && stage.code !== NON_PRODUCTIVE_ACTIVITY;
}

/** Whether a batch shown in `source` may be dropped on `target`: another, productive stage. */
export function canDropOn(source: ProductionStage, target: ProductionStage): boolean {
	return target.id !== source.id && isProductiveStage(target);
}


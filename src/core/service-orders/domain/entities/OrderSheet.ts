import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import type { BullLocation } from './ServiceBull';

export type ServiceMethodType = 'TRADITIONAL' | 'AI';

/** What the sheet does: start or plan an order, or register one that already ended. */
export type OrderSheetMode = 'issue' | 'register';

export type BatchSelectionMode = 'complete' | 'partial';

export interface SelectedBatchState {
	batchId: number;
	batchName: string;
	mode: BatchSelectionMode;
	/**
	 * Specific caravan IDs selected when mode === 'partial'.
	 * When mode === 'complete', all eligible breeding females are automatically included.
	 */
	selectedCaravanIds: number[];
}

/** The trip of a bull through a registered service: where it came from and where it went. */
export interface BullStayRow {
	maleId: number;
	tag: string;
	originBatchId: number | '';
	joinedAt: string;
	retiredAt: string;
	destinationBatchId: number | '';
	/** What its movements say, to warn when the operator declares something else. */
	location: BullLocation | null;
}

/** Errors of the server by field ("lots.0.bulls.1.origin_batch_id"). */
export type OrderSheetErrors = Record<string, string[]>;

/** What the sheet declares besides its batches: the days, the bulls or the semen, and the trip of each bull. */
export interface OrderSheet {
	startDate: string;
	endDate: string;
	observations: string;
	employeeId: number | null;
	completedByEmployeeId: number | null;
	bullsByBatch: Record<number, number[]>;
	rotationBatches: number[];
	plannedSemen: Record<number, number | null>;
	staysByBatch: Record<number, BullStayRow[]>;
}

/** The females of a batch, by what the rules of a service do with each one. */
export interface LotFemales {
	/** Empty and of a breeding category: what a natural service exposes. */
	serviceable: Caravan[];
	/** Serviceable, not excluded by the owner and owing no tacto: what can be picked one by one. */
	apt: Caravan[];
	/** Serviceable but excluded by the owner from breeding. */
	excluded: Caravan[];
	pregnant: Caravan[];
	/** Serviceable but still owing her tacto to another order. */
	pendingTacto: Caravan[];
}

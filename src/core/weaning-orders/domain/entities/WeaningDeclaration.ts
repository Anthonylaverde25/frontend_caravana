import type { CategoryPair } from '@/core/batch-types/domain/batchCategoryFit';
import type { WeighingIncidentDeclaration } from '@/core/weighing/domain/entities/WeighingIncident';
import type { WeaningDestinationMode, WeaningOrderCategoryMode } from './WeaningOrder';
import type { WeaningType } from './WeaningType';

/** An order for the chute, or a weaning that already happened. */
export type WeaningFormMode = 'order' | 'register';

/** Where the screen sends calves: an existing batch, the name of one to create, or where they are. */
export interface DestinationDraft {
	key: string;
	kind: 'existing' | 'new' | 'stay';
	batchId: number | null;
	name: string;
	/** Only for a new batch: corral, pasture, or left for the scan (orders only). */
	isConfined: boolean | null;
}

/** What the screen says about one calf. */
export interface CalfDraft {
	destinationKey: string | null;
	category: Omit<CategoryPair, 'sex'> | null;
	weight: string;
	/** Declared not weighed; only meaningful while no weight is typed. */
	notWeighed: boolean;
	observations: string;
}

/** The open order a registration comes from, with what it planned, to tell when it differs. */
export interface SourceOrder {
	id: number;
	code: string;
	plannedDestinations: string;
	plannedType: WeaningType | '';
	assigneeId?: number | null;
}

export interface WeaningFormHeader {
	weaningDate: string;
	weaningType: WeaningType | '';
	employeeId: number | null;
	completedByEmployeeId: number | null;
	responsable: string;
	observations: string;
}

/** Everything declared about a weaning, as the screens write it. */
export interface WeaningDeclaration {
	calfIds: number[];
	destinationMode: WeaningDestinationMode;
	/** One for all, or the batches the calves are assigned to one by one. */
	destinations: DestinationDraft[];
	header: WeaningFormHeader;
	categoryMode: WeaningOrderCategoryMode;
	/** What is said per calf; one that is missing says nothing. */
	calves: Record<number, CalfDraft>;
	/** "Registrar destetadas": the open order these calves belong to. Weaning them executes it. */
	sourceOrder: SourceOrder | null;
	/** A problem with the weighing, declared for the calves weighed later. */
	weighingIncident: WeighingIncidentDeclaration | null;
}

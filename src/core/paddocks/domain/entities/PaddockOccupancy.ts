import { Paddock } from './Paddock';
import { PaddockCover } from './PaddockCover';
import { PaddockEnvironment } from './PaddockEnvironment';
import { PaddockWaterlogging, PaddockWaterloggingTendency } from './PaddockWaterlogging';
import { PaddockWaterTableReading } from './PaddockWaterTable';
import { PaddockWaterTableSalinity } from './PaddockWaterTableSalinity';

/** An incident without an order that lives in the paddock: bulls and females together with no service (P13/P16). */
export interface PaddockIncident {
	id: number;
	service_order_id: number | null;
	type: string;
	type_label: string;
	female_caravan_id: number | null;
	female_identification: string | null;
	paddock: { id: number; name: string | null } | null;
	detail: string;
	metadata: Record<string, unknown>;
	status: 'OPEN' | 'RESOLVED';
	status_label: string;
	actions: ('SET_ASIDE' | 'VIEW_ORDER' | 'REGISTER_SERVICE' | 'ALREADY_SEPARATED' | 'BULLS_SEPARATED')[];
	resolution: string | null;
	resolved_at: string | null;
	created_at: string | null;
}

/** What a batch is: its activity (Cría, Recría…) and its type within it. */
export interface BatchKind {
	activityName: string | null;
	typeCode: string | null;
	typeName: string | null;
}

/** Females of a batch with the bulls today, told by how they entered. */
export interface FemalesWithBulls {
	/** Chosen for the service. */
	serviceFemales: number;
	/** Left with the bulls without planning it. */
	unplannedFemales: number;
}

export interface PaddockOccupant extends FemalesWithBulls, BatchKind {
	id: number;
	name: string;
	heads: number;
	totalKg: number | null;
	since: string;
	days: number | null;
	/** Females today: where the bulls can be let out. */
	females: number;
	/** Its bulls serving in another paddock: still its own, counted where they are. */
	servingAway: number;
}

/** A bull in service counted in a paddock other than his batch's: he never leaves his batch (his Torada). */
export interface PaddockServingBull {
	caravanId: number;
	tag: string;
	orderId: number;
	code: string;
	batchId: number | null;
	/** Bulls serving here: the batch they belong to. */
	batchName?: string | null;
	/** Bulls serving away: the paddock where they are. */
	paddockId?: number;
	paddockName?: string | null;
}

export interface PaddockWeightFigures {
	heads: number;
	weighed: number;
	averageKg: number | null;
	/** The kilos of the animals with a weight on record: the others add nothing. */
	totalKg: number | null;
}

/** One category of the animals in a paddock today, across its batches (bulls out on a service left out). */
export interface PaddockCategoryWeight extends PaddockWeightFigures {
	categoryId: number | null;
	name: string | null;
	/** A category of both sexes (Ternero), told per sex, males first; null for the others. */
	sexes: (PaddockWeightFigures & { sex: 'M' | 'H' })[] | null;
}

/** A paddock today: its batches, or how long it rests. Load per ha only when it has a surface. */
export interface PaddockOccupancy extends Paddock {
	isOccupied: boolean;
	occupiedSince: string | null;
	daysOccupied: number | null;
	lastLeftOn: string | null;
	daysResting: number | null;
	heads: number;
	totalKg: number | null;
	headsPerHa: number | null;
	/** The average is only told per category: one figure over cows and calves describes no animal. */
	categoryWeights: PaddockCategoryWeight[];
	batches: PaddockOccupant[];
	/** The service order whose bulls are here today (P18); `together`: other orders sharing the paddock (a juntada). */
	service: {
		orderId: number;
		code: string;
		/** Its service ended (last females left) with the bulls still here; null while it serves. */
		endedOn: string | null;
		together: { orderId: number; code: string; endedOn: string | null }[];
	} | null;
	/** Open incidents of the paddock, e.g. an unplanned crossing. */
	openIncidents: PaddockIncident[];
	/** Bulls of a batch elsewhere that serve here: `heads` already counts them. */
	bullsServingHere: PaddockServingBull[];
	/** Bulls of a batch here that serve in another paddock: `heads` already leaves them out. */
	bullsServingAway: PaddockServingBull[];
	/** What it is used for today, with its plants; null when never recorded, and always in a pen. */
	currentCover: PaddockCover | null;
	/** Its kinds of land, highest first; empty when never declared, and always in a pen. */
	environments: PaddockEnvironment[];
	/** The water it has today; null when it has none, and always in a pen. */
	waterlogging: PaddockWaterlogging | null;
	/** Null when it was never under water and has no low land. */
	waterloggingTendency: PaddockWaterloggingTendency | null;
	/** The last reading of its water table; null when it was never measured, and always in a pen. */
	waterTable: PaddockWaterTableReading | null;
	/** Its last salinity sample, with a day of its own; null when it was never sampled, and always in a pen. */
	waterTableSalinity: PaddockWaterTableSalinity | null;
}

/** A batch that is in no paddock today. */
export interface LooseBatch extends FemalesWithBulls, BatchKind {
	id: number;
	name: string;
	heads: number;
}

export interface OccupancyOverview {
	paddocks: PaddockOccupancy[];
	withoutPaddock: LooseBatch[];
	/** Batches without animals: nothing to place, but they can be brought into a paddock too. */
	emptyWithoutPaddock: LooseBatch[];
}

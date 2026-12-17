import { Paddock } from './Paddock';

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
	actions: ('SET_ASIDE' | 'VIEW_ORDER' | 'REGISTER_SERVICE' | 'ALREADY_SEPARATED')[];
	resolution: string | null;
	resolved_at: string | null;
	created_at: string | null;
}

export interface PaddockOccupant {
	id: number;
	name: string;
	typeCode: string | null;
	heads: number;
	totalKg: number | null;
	since: string;
	days: number | null;
	/** Females today: where the bulls can be let out. */
	females: number;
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
	service: { orderId: number; code: string; together: { orderId: number; code: string }[] } | null;
	/** Open incidents of the paddock, e.g. an unplanned crossing. */
	openIncidents: PaddockIncident[];
}

/** A batch that is in no paddock today. */
export interface LooseBatch {
	id: number;
	name: string;
	typeCode: string | null;
	heads: number;
}

export interface OccupancyOverview {
	paddocks: PaddockOccupancy[];
	withoutPaddock: LooseBatch[];
	/** Batches without animals: nothing to place, but they can be brought into a paddock too. */
	emptyWithoutPaddock: LooseBatch[];
}

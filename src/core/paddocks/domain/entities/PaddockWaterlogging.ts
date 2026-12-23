/** How much of the paddock the water took. Whether it can be grazed is the person's call, and is not recorded. */
export type WaterloggingExtent = 'PARTIAL' | 'TOTAL';

/** One time a paddock was under water. */
export interface PaddockWaterlogging {
	id: number;
	paddockId: number;
	extent: WaterloggingExtent;
	/** First day with water. */
	startedOn: string;
	/** First day without it; null while it still has. */
	endedOn: string | null;
	isCurrent: boolean;
	/** Days it lasted, or has been so far. */
	days: number;
	/** Hectares under water, "30.00"; null when it is the whole paddock or nobody said how much. */
	areaHa: string | null;
	notes: string | null;
}

/** Why the paddock may get waterlogged: the times it was and the low land it has. Read, never declared. */
export interface PaddockWaterloggingTendency {
	/** The current one included. */
	times: number;
	firstOn: string | null;
	/** Of the ones that ended. */
	averageDays: number | null;
	hasLowland: boolean;
	/** Null when the hectares of its low land are not all known. */
	lowlandPercent: number | null;
}

export interface PaddockWaterloggingDraft {
	extent: WaterloggingExtent;
	startedOn: string;
	endedOn: string | null;
	areaHa: string | null;
	notes: string | null;
}

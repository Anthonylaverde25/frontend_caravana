export type WaterTableSalinityLevel = 'LOW' | 'MEDIUM' | 'HIGH';

/** How salty the water table (napa) of a paddock was on one day. */
export interface PaddockWaterTableSalinity {
	id: number;
	paddockId: number;
	/** The day the water was drawn, not the laboratory's. */
	sampledOn: string;
	/** dS/m, "1.80". */
	salinityDsM: string;
	/** The range it falls in, decided by the backend: "Poca sal". */
	level: WaterTableSalinityLevel;
	levelLabel: string;
	notes: string | null;
}

/** The ranges a salinity is read by, and where they come from. */
export interface WaterTableSalinityReference {
	source: string;
	levels: { level: WaterTableSalinityLevel; label: string; range: string }[];
}

export interface PaddockWaterTableSalinities {
	reference: WaterTableSalinityReference;
	/** Newest first. */
	samples: PaddockWaterTableSalinity[];
}

export interface PaddockWaterTableSalinityDraft {
	sampledOn: string;
	/** As typed: "1,8". */
	salinityDsM: string;
	notes: string | null;
}

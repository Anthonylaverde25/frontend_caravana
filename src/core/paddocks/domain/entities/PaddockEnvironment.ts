/** A kind of land inside a paddock, by its position and its salts. */
export type PaddockEnvironmentCode = 'UPLAND' | 'MIDSLOPE' | 'LOWLAND' | 'SWEET_LOWLAND' | 'SALINE_LOWLAND';

/** A kind of land present in a paddock. The producer declares it; nothing infers it. */
export interface PaddockEnvironment {
	environment: PaddockEnvironmentCode;
	label: string;
	/** Hectares it takes up, "60.00"; null when it is there but nobody said how much. */
	areaHa: string | null;
}

export interface PaddockEnvironmentDraft {
	environment: PaddockEnvironmentCode;
	areaHa: string | null;
}

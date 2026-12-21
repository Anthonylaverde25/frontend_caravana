/** A paddock (open land) or a pen (facility) of the company. */
export type PaddockKind = 'PASTURE' | 'PEN';

export interface Paddock {
	id: number;
	name: string;
	code: string | null;
	/** Hectares as the API keeps them ("120.50"); null when unknown. */
	areaHa: string | null;
	kind: PaddockKind;
	kindLabel: string;
	isActive: boolean;
	notes: string | null;
	/**
	 * Hectares of the drawn outline ("104.3120"), null without one. The declared areaHa is the
	 * one every indicator uses until the producer adopts the measured hectares.
	 */
	measuredAreaHa: string | null;
}

export interface PaddockDraft {
	name: string;
	code: string;
	areaHa: string;
	kind: PaddockKind;
	notes: string;
}

/** Where a batch is today, as the batch list carries it. */
export interface CurrentPaddock {
	id: number;
	name: string;
	kind: PaddockKind;
	/** Y-m-d the batch entered. */
	since: string;
}

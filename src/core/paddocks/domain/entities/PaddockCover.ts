import type { ForageLifeCycle } from '@/core/forages/domain/entities/Forage';

/** What a paddock is for during a period; it says nothing about when its plants were sown. */
export type PaddockLandUse = 'FORAGE' | 'NATURAL' | 'STUBBLE' | 'CROP';

export interface CoverForage {
	forageId: number;
	name: string;
	lifeCycle: ForageLifeCycle;
	/** Y-m-d; null when unknown or, in a natural field, because it grew by itself. */
	sownOn: string | null;
}

/** What a paddock was used for between two dates; without an end it is what it has today. */
export interface PaddockCover {
	id: number;
	paddockId: number;
	landUse: PaddockLandUse;
	landUseLabel: string;
	/** Null when the producer does not know since when. */
	startedOn: string | null;
	endedOn: string | null;
	isCurrent: boolean;
	/** Perennial as soon as one of its plants is; null without plants. */
	lifeCycleLabel: string | null;
	notes: string | null;
	forages: CoverForage[];
}

export type CoverForageDraft = Pick<CoverForage, 'forageId' | 'sownOn'>;

export interface PaddockCoverDraft {
	landUse: PaddockLandUse;
	startedOn: string | null;
	/** Only for a past use, added to the history. */
	endedOn: string | null;
	notes: string;
	forages: CoverForageDraft[];
}

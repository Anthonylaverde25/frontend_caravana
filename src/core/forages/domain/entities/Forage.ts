export type ForageFamily = 'GRASS' | 'LEGUME' | 'OTHER';
export type ForageLifeCycle = 'ANNUAL' | 'PERENNIAL';

/** A plant of the company's list. Never deleted, only switched off. */
export interface Forage {
	id: number;
	name: string;
	scientificName: string | null;
	family: ForageFamily;
	familyLabel: string;
	lifeCycle: ForageLifeCycle;
	lifeCycleLabel: string;
	isActive: boolean;
}

export interface ForageDraft {
	name: string;
	scientificName: string;
	/** Empty until the person chooses: neither is assumed. */
	family: ForageFamily | '';
	lifeCycle: ForageLifeCycle | '';
}

import type { ArrivalFindingCode } from './EntryOrder';

/** One category bought, as the reception reads it. */
export interface CategoryLine {
	position: number;
	name: string | null;
	/** animal_categories.sex: a heifer category is H, a calf category BOTH. */
	sex: 'M' | 'H' | 'BOTH' | null;
}

/** One line of the caravan grid of a reception, as it is written. */
export interface ReceptionRow {
	key: number;
	caravana: string;
	sex: 'M' | 'H' | '';
	/**
	 * The sex a tag line carried ("0331 M") when the order fixes the sex of every caravan: it is not
	 * the row's sex (the order's is), it is kept apart to be shown and sent, so a sex the order does
	 * not admit is told on the row instead of hiding behind the fixed one. Rewriting the tag clears it.
	 */
	said_sex: 'M' | 'H' | '';
	breed_position: number | '';
	category_position: number | '';
	/** The breed chosen while its coat is still to choose (an order with that breed in several coats). */
	breed_name: string;
	weight: string;
	body_condition: string;
	/** What the animal came off the truck with. */
	arrival_findings: ArrivalFindingCode[];
}

/** What the grid needs to know about the order the animals are received on. */
export interface ReceptionTroopContext {
	/** Only a troop of both sexes asks the sex of each caravan. */
	isMixed: boolean;
	/** Only several breeds ask the breed of each caravan. A line is a breed and its coat. */
	breeds: {
		position: number;
		letter: string;
		label: string;
		breedName: string;
		colorName: string | null;
		categoryPosition?: number | null;
	}[];
	/** The order's categories; a caravan declares its line only when its sex admits several. */
	categories: CategoryLine[];
	/** Some animal's sex admits several categories: the grid shows the CAT column. */
	needsCategory: boolean;
	/** The sex every caravan has when the troop is of one sex. */
	inheritedSex: 'M' | 'H' | null;
	minWeight: number | null;
	maxWeight: number | null;
}

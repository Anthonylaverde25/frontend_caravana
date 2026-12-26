/**
 * An exit load while it is being filled in: the animals, the header, the DTE and how it was charged.
 * What is typed stays a string until it is sent.
 */

export type ExitLoadMode = 'issue' | 'execute' | 'register';

/** One animal of the load as the grid edits it: the typed weight stays a string until sent. */
export interface ExitRow {
	caravanId: number;
	label: string;
	categoryName: string | null;
	/** The batch it leaves from: the grid groups the load by it. */
	batchId: number | null;
	batchName: string | null;
	activityName: string | null;
	isPregnant: boolean;
	/**
	 * The running service a bull works in, away from his batch: a whole batch comes into the load
	 * without him, and marking him takes him out of that service on the sale date.
	 */
	servesIn?: string | null;
	/** The last weighing: a hint in the empty cell, and what "Completar con el último peso" uses. */
	lastWeight: number | null;
	weight: string;
	/**
	 * Marked: it leaves with this load. A batch comes in all marked and the ones that do not go are
	 * unmarked; on execute, the ones that went up on the truck.
	 */
	leaves: boolean;
}

export interface ExitHeader {
	buyerId: number | null;
	exitDate: string;
	employeeId: number | null;
	completedByEmployeeId: number | null;
	responsable: string;
	observations: string;
	exitBatchId: number | null;
}

export interface ExitDteDraft {
	number: string;
	date: string;
	heads: string;
	/** Typed by hand: it stops following the head count of the load. */
	headsTouched: boolean;
}

/** How the sale was charged: the question is asked once for the load, not animal by animal. */
export type PricingMode = 'NONE' | 'PER_KG' | 'PER_CATEGORY' | 'PER_HEAD' | 'TOTAL';

/** Per kg: each animal's own kg, or the truck's total kg spread over the load. */
export type WeightSource = 'ANIMAL' | 'LOAD';

export interface ExitPricing {
	mode: PricingMode;
	pricePerKg: string;
	weightSource: WeightSource;
	loadKg: string;
	pricePerHead: string;
	total: string;
	/** Per kg by category: the $/kg of each category of the load, by its name. */
	categoryPrices: Record<string, string>;
}

export const EMPTY_PRICING: ExitPricing = {
	mode: 'PER_KG',
	pricePerKg: '',
	weightSource: 'ANIMAL',
	loadKg: '',
	pricePerHead: '',
	total: '',
	categoryPrices: {}
};

/** What one animal leaves with, once the pricing of the load is applied. */
export interface PricedLine {
	weightKg: number | null;
	/** The share of the truck's kg, not a weighing of the animal. */
	estimated: boolean;
	pricePerKg: number | null;
	amount: number | null;
}

/** What a category of the load weighs and is worth: the balance of the movement. */
export interface CategoryBalance {
	category: string;
	heads: number;
	weightKg: number;
	/** Some kg are estimated: the truck's total spread, or the last weighing of an issued order. */
	estimated: boolean;
	amount: number;
	/** The $/kg of the category when one applies to all of it. */
	pricePerKg: number | null;
}

export interface ExitTotals {
	heads: number;
	calves: number;
	weightKg: number;
	/** Some of the kg are the truck's total spread over the animals. */
	weightEstimated: boolean;
	amount: number;
	/** Rows that leave without an amount (no weight, or no price yet). */
	withoutAmount: number;
}

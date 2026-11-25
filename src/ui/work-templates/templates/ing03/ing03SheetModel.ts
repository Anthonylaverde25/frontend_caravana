import { breedsOfCategory, printableBreedLetters } from '@/features/entry-orders/breedLetters';
import type { EntryOrder, EntryOrderDte, EntryOrderReceiptSheet } from '@/features/entry-orders/types';

/** A breed of a category line as the sheet prints it: its letter only when the category has several. */
export interface Ing03Breed {
	letter: string | null;
	label: string;
	heads: number | null;
}

/** A category line of the TROPA table: what is fixed, what the chute writes, and where it goes. */
export interface Ing03Category {
	position: number;
	name: string;
	heads: number | null;
	/** A Ternero of both sexes: each line marks M or H. */
	mixed: boolean;
	/** "3 M / 3 H" when the purchase says it. */
	sexSplit: string | null;
	/** "machos" on a Ternero line of a troop of one sex: printed, never marked. */
	fixedSex: string | null;
	breeds: Ing03Breed[];
	/** Where its animals go by the order's rules ("Machos → Recría Novillitos"); empty, no rule. */
	destination: string[];
}

/** A batch the head being identified already are in: its code on the LOTE column. */
export interface Ing03Lot {
	code: string;
	name: string;
	heads: number;
}

export interface Ing03SheetModel {
	dte: EntryOrderDte | null;
	/**
	 * The head of this DTE were already received by count and wait for their caravan: the sheet
	 * identifies them (the paper says so, the arrival date is printed and a blank line is a head still
	 * to identify, not one that did not arrive).
	 */
	identifying: boolean;
	/** Head the sheet was issued for: its blank lines. */
	toIdentify: number;
	categories: Ing03Category[];
	/** Several categories: each line writes its number (Cat.). */
	needsCategory: boolean;
	/** A Ternero of both sexes: each line marks M | H. */
	mixed: boolean;
	/** A category with several breeds: each line writes the letter (or the breed in words). */
	needsBreed: boolean;
	averaged: boolean;
	written: boolean;
	/** Identifying head spread over several batches: each line says which (L1, L2…). */
	lots: Ing03Lot[];
	/** Every animal goes to one batch, by the order or because the head are already there. */
	singleDestination: string | null;
	/** Where what has no rule ends ("Tránsito EN-…"); null when every animal has a batch. */
	transit: string | null;
}

const sexWord = { M: 'Machos', H: 'Hembras' } as const;

/** "2026-11-24" → "24/11/2026". */
export const ing03Day = (iso: string | null | undefined): string | null => {
	const match = iso?.match(/^(\d{4})-(\d{2})-(\d{2})/);

	return match ? `${match[3]}/${match[2]}/${match[1]}` : null;
};

/** The rules of the order for one category line, in words. */
const destinationOf = (order: EntryOrder, position: number, breedLabel: (breedPosition: number) => string): string[] =>
	order.destinations
		.filter((rule) => rule.category_position === position)
		.map((rule) => {
			const who = [
				rule.breed_position != null ? breedLabel(rule.breed_position) : null,
				rule.sex_scope !== 'ALL' ? sexWord[rule.sex_scope] : null
			]
				.filter(Boolean)
				.join(' ');

			return `${who ? `${who} ` : ''}→ ${rule.batch.name ?? `Lote #${rule.batch.id}`}`;
		});

/**
 * What an ING-03 prints for its order and DTE: the TROPA table (each datum fixed or to write) and
 * where the animals go — the order's rules, or, when the sheet identifies head already received, the
 * batches they are in.
 */
export const ing03SheetModelOf = (order: EntryOrder, sheet: EntryOrderReceiptSheet): Ing03SheetModel => {
	const dte = order.dtes.find((d) => d.id === sheet.dte_id) ?? null;
	// Frozen when the sheet was issued: the paper is read as it was printed.
	const identifying = sheet.destination_mode === 'IDENTIFY';
	const letters = printableBreedLetters(order);
	const breedLabel = (breedPosition: number) => order.breeds.find((b) => b.position === breedPosition)?.label ?? '';

	const categories = [...order.categories]
		.sort((a, b) => a.position - b.position)
		.map((category): Ing03Category => {
			const breeds = breedsOfCategory(order, category.position);
			// Machos and hembras by breed, or — a purchase of one category — as the purchase declared them.
			const byBreed = breeds.reduce((sum, b) => sum + (b.male_count ?? 0) + (b.female_count ?? 0), 0) > 0;
			const single = order.categories.length === 1;
			const males = byBreed ? breeds.reduce((sum, b) => sum + (b.male_count ?? 0), 0) : single ? (order.male_count ?? 0) : 0;
			const females = byBreed ? breeds.reduce((sum, b) => sum + (b.female_count ?? 0), 0) : single ? (order.female_count ?? 0) : 0;

			return {
				position: category.position,
				name: category.name ?? `Categoría ${category.position}`,
				heads: category.head_count,
				// Marked per line only when the purchase brings both sexes: a troop of machos (or hembras)
				// fixes the sex of every line, even of a category that admits both (Ternero).
				mixed: category.sex === 'BOTH' && order.sex_composition === 'MIXED',
				sexSplit: category.sex === 'BOTH' && order.sex_composition === 'MIXED' && males + females > 0 ? `${males} M / ${females} H` : null,
				fixedSex:
					category.sex === 'BOTH' && (order.sex_composition === 'MALE' || order.sex_composition === 'FEMALE')
						? sexWord[order.sex_composition === 'MALE' ? 'M' : 'H'].toLowerCase()
						: null,
				breeds: breeds.map((b) => ({
					letter: letters.get(b.position) ?? null,
					label: b.label,
					heads: b.head_count ?? null
				})),
				destination: destinationOf(order, category.position, breedLabel)
			};
		});

	const pending = dte?.pending_by_batch.filter((p) => p.head_count > 0) ?? [];
	const lots = sheet.lot_legend.map((lot) => ({
		code: lot.code,
		name: lot.name ?? `Lote #${lot.batch_id}`,
		heads: lot.head_count
	}));
	const batchesOfRules = new Set(order.destinations.map((rule) => rule.batch.id));
	const oneRuleBatch = !order.needs_transit_batch && batchesOfRules.size === 1 ? order.destinations[0].batch : null;
	const transitName = order.batch_name ?? `Tránsito ${order.code}`;

	return {
		dte,
		identifying,
		toIdentify: sheet.expected_head_count,
		categories,
		needsCategory: categories.length > 1,
		mixed: categories.some((c) => c.mixed),
		needsBreed: categories.some((c) => c.breeds.length > 1),
		averaged: sheet.weighing_mode === 'AVERAGE',
		written: sheet.reference_mode !== 'CODE',
		lots,
		singleDestination: identifying
			? lots.length === 0 && pending.length === 1
				? (pending[0].batch.name ?? `Lote #${pending[0].batch.id}`)
				: null
			: oneRuleBatch
				? (oneRuleBatch.name ?? `Lote #${oneRuleBatch.id}`)
				: null,
		transit:
			identifying || oneRuleBatch
				? null
				: order.needs_transit_batch || order.destinations.length === 0
					? transitName
					: null
	};
};

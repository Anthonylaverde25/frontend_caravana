import { lineOfRow } from './receptionDestinations';
import type { SexCheck } from './sexCheck';
import type { ReceptionRow, ReceptionTroopContext } from '../entities/ReceptionRow';

/** What a purchase counted, line by line: the categories bought and the breeds it said how many of. */
export interface PurchaseLines {
	categories: { position: number; name: string | null; head_count: number | null }[];
	breeds: { position: number; label: string; category_position?: number | null; head_count?: number | null }[];
	/** Caravans already received on each line, in earlier receptions (none on "Registrar ingreso"). */
	receivedByCategory?: { position: number; received_count: number }[];
	receivedByBreed?: { position: number; received_count: number }[];
}

/** A line the caravans go over: "Vaquillona", bought 4, with this reception 5. */
export interface LineExcess {
	kind: 'category' | 'breed';
	what: string;
	declared: number;
	received: number;
}

const receivedOn = (list: PurchaseLines['receivedByCategory'], position: number) =>
	list?.find((r) => r.position === position)?.received_count ?? 0;

/**
 * The category lines and counted breeds the caravans being loaded take over what the purchase
 * bought, over the whole order: what the server raises as "Categoría de más" / "Raza de más".
 * Asked before registering, never a block. A category is only checked on a purchase of several
 * (one line is the DTE's count), and a breed only when the purchase said how many head of it.
 */
export const lineExcessesOf = (
	purchase: PurchaseLines,
	rows: ReceptionRow[],
	troop: ReceptionTroopContext
): LineExcess[] => {
	const filled = rows.filter((row) => row.caravana.trim() !== '');
	const categoryName = (position: number | null | undefined) =>
		purchase.categories.find((c) => c.position === position)?.name ?? null;
	const excesses: LineExcess[] = [];

	if (purchase.categories.length > 1) {
		purchase.categories.forEach((line) => {
			if (line.head_count == null) return;

			const loading = filled.filter((row) => lineOfRow(row, troop)?.position === line.position).length;
			const received = receivedOn(purchase.receivedByCategory, line.position) + loading;

			if (loading > 0 && received > line.head_count)
				excesses.push({
					kind: 'category',
					what: line.name ?? `Categoría ${line.position}`,
					declared: line.head_count,
					received
				});
		});
	}

	purchase.breeds.forEach((breed) => {
		if (breed.head_count == null) return;

		const loading = filled.filter(
			(row) => row.breed_position !== '' && Number(row.breed_position) === breed.position
		).length;
		const received = receivedOn(purchase.receivedByBreed, breed.position) + loading;
		const of = categoryName(breed.category_position);

		if (loading > 0 && received > breed.head_count)
			excesses.push({
				kind: 'breed',
				what: of ? `${breed.label} (${of})` : breed.label,
				declared: breed.head_count,
				received
			});
	});

	return excesses;
};

/**
 * The lines of a troop still in its form ("Registrar ingreso"): the head of each category and of
 * each counted breed as written, with the names the declared context gave them. Nothing received yet.
 */
export const purchaseLinesOfForm = (
	values: {
		categories?: { head_count?: number | null }[];
		breeds?: { category_position?: number | null; head_count?: number | null }[];
	},
	troop: ReceptionTroopContext
): PurchaseLines => ({
	categories: (values.categories ?? []).map((c, i) => ({
		position: i + 1,
		name: troop.categories[i]?.name ?? null,
		head_count: c.head_count ?? null
	})),
	breeds: (values.breeds ?? []).map((b, i) => ({
		position: i + 1,
		label: troop.breeds[i]?.label ?? '',
		category_position: b.category_position ?? null,
		head_count: b.head_count ?? null
	}))
});

/** What the caravans being registered take over the purchase: of a sex, of a category, of a breed. */
export interface PurchaseMismatch {
	sex: SexCheck | null;
	lines: LineExcess[];
}

/** The mismatch to ask about before registering, or null when the caravans fit the purchase. */
export const purchaseMismatchOf = (sex: SexCheck | null, lines: LineExcess[]): PurchaseMismatch | null =>
	sex?.exceeds || lines.length > 0 ? { sex: sex?.exceeds ? sex : null, lines } : null;

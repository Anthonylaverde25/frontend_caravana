import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import type { CastrationStatus } from '@/core/caravans/domain/entities/Castration';
import type { AnimalCategory, AnimalSubcategory } from '@/core/categories/domain/entities/AnimalCategory';
import { shortSubcategoryName } from '@/features/categories/categoryLabels';
import { animalLabel, compareByTag, isTagged, searchableTag } from '@/core/caravans/domain/services/animalLabel';
import { travelsWith } from '@/core/caravans/domain/services/calfAtFoot';

export type TransferSexFilter = 'ALL' | 'M' | 'H';

/** One animal of the source batch, as the transfer grid shows it. */
export interface TransferAnimalRow {
	id: number;
	tag: string;
	/** Transfers work by tag: an untagged calf is not ticked, it goes with its mother. */
	tagged: boolean;
	/** The mother an untagged calf at foot goes with, in this same batch. */
	motherId: number | null;
	sex: 'M' | 'H' | null;
	breed: string | null;
	category: string | null;
	categoryId: number | null;
	subcategoryId: number | null;
	categoryCode: string | null;
	/** Males only: whole (bull line) or castrated (steer line). Null for a female. */
	castration: CastrationStatus | null;
	teeth: number;
	weight: number | null;
	state: string | null;
	/** Months of the current gestation, when one is recorded: a pregnant female to finishing is warned about. */
	gestationMonths: number | null;
	search: string;
}

/** "Vaquillona / Reposición": the category with its subcategory, as the rest of the app writes it. */
function categoryLabelOf(c: Caravan): string | null {
	const name = c.category_name ?? c.category;

	if (!name || !c.subcategory_name) return name;

	const short = shortSubcategoryName({ name } as AnimalCategory, { name: c.subcategory_name } as AnimalSubcategory);

	return `${name} / ${short}`;
}

export const SEX_LABEL: Record<'M' | 'H', string> = { M: 'Macho', H: 'Hembra' };

/** The live animals of the batch, sorted by tag. Dead or sold animals are never operated on. */
export function toTransferRows(caravans: Caravan[], batchId: number): TransferAnimalRow[] {
	const live = caravans.filter((c) => c.batch_id === batchId && !c.death && !c.exit);

	return live
		.sort(compareByTag)
		.map((c) => ({
			id: c.id,
			tag: animalLabel(c),
			tagged: isTagged(c),
			motherId: travelsWith(c, live),
			sex: c.sex,
			breed: c.breed,
			category: categoryLabelOf(c),
			categoryId: c.category_id,
			subcategoryId: c.subcategory_id,
			categoryCode: c.category_code,
			castration: c.sex === 'M' ? (c.castration_status ?? 'NOT_RECORDED') : null,
			teeth: c.teeth,
			weight: c.current_weight,
			state: c.physiological_state?.label ?? null,
			gestationMonths: c.active_gestation?.gestation_months ?? null,
			search: searchableTag(c)
		}));
}

/** The ticked animals plus the untagged calves at foot of the ticked mothers. */
export function withCalvesAtFoot(rows: TransferAnimalRow[], ticked: Set<number>): Set<number> {
	const calves = rows.filter((row) => row.motherId !== null && ticked.has(row.motherId)).map((row) => row.id);

	return calves.length > 0 ? new Set([...ticked, ...calves]) : ticked;
}

/** An animal and the untagged calves that go with it: one batch has to receive them all. */
export function withItsCalves(rows: TransferAnimalRow[], row: TransferAnimalRow): TransferAnimalRow[] {
	return [row, ...rows.filter((calf) => calf.motherId === row.id)];
}

export function filterTransferRows(
	rows: TransferAnimalRow[],
	search: string,
	sex: TransferSexFilter
): TransferAnimalRow[] {
	const term = search.trim().toLowerCase();

	return rows.filter((row) => (sex === 'ALL' || row.sex === sex) && (!term || row.search.includes(term)));
}

export function countBySex(rows: TransferAnimalRow[]): Record<TransferSexFilter, number> {
	return {
		ALL: rows.length,
		M: rows.filter((r) => r.sex === 'M').length,
		H: rows.filter((r) => r.sex === 'H').length
	};
}

/** How many animals of each category the batch holds, and how many of them are ticked. */
export interface CategoryCount {
	category: string;
	total: number;
	picked: number;
}

const NO_CATEGORY = 'Sin categoría';

export function countByCategory(rows: TransferAnimalRow[], chosen: Set<number>): CategoryCount[] {
	const byCategory = new Map<string, CategoryCount>();

	rows.forEach((row) => {
		const category = row.category ?? NO_CATEGORY;
		const entry = byCategory.get(category) ?? { category, total: 0, picked: 0 };
		entry.total += 1;
		entry.picked += chosen.has(row.id) ? 1 : 0;
		byCategory.set(category, entry);
	});

	return [...byCategory.values()].sort((a, b) => b.total - a.total || a.category.localeCompare(b.category));
}

/** A destination batch of the transfer, existing or just created from the destination modal. */
export interface DestinationBatchRef {
	batchId: number;
	batchName: string;
	isNew: boolean;
}

/** The batch one animal goes to, with the activity it belongs to: the batch decides the activity. */
export interface AssignedBatch extends DestinationBatchRef {
	activityId: number;
	activityName: string;
	activityColor: string;
}

/** One destination activity of the transfer and the batches it fills: it becomes one order. */
export interface ActivityTotals {
	activityId: number;
	activityName: string;
	activityColor: string;
	batches: { ref: AssignedBatch; count: number }[];
	head: number;
}

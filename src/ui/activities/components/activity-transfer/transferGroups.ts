import type { ActivityBatch } from '@/core/activities/domain/entities/Activity';
import type { BatchType } from '@/core/batch-types/domain/entities/BatchType';
import { batchTypeAccepts, claimedSubcategories, pairFit as fit, type CategoryPair } from '@/core/batch-types/domain/batchCategoryFit';
import type { AnimalCategory } from '@/core/categories/domain/entities/AnimalCategory';
import { labelOfPair } from '@/features/categories/categoryLabels';
import type { TransferAnimalRow } from './activityTransfer';
import { currentKey } from './targetCategory';

/** Ticked animals that share a target category and a sex: they are decided together. */
export interface TransferGroup {
	key: string;
	categoryId: number | null;
	subcategoryId: number | null;
	sex: 'M' | 'H' | null;
	label: string;
	caravanIds: number[];
}

type Pair = CategoryPair;

const SEX_GROUP: Record<'M' | 'H', string> = { M: 'Machos', H: 'Hembras' };

const parseKey = (key: string | null): Pair | null => {
	if (!key) return null;

	const [category, subcategory] = key.split(':');

	return category ? { categoryId: Number(category), subcategoryId: subcategory ? Number(subcategory) : null } : null;
};

/** The target category of an animal: the one chosen in its cell, or the one it has. */
export const targetPairOf = (row: TransferAnimalRow, targets: Record<number, string>): Pair | null =>
	parseKey(targets[row.id] ?? currentKey(row));

export const groupKeyOf = (row: TransferAnimalRow, targets: Record<number, string>): string =>
	`${targets[row.id] ?? currentKey(row) ?? 'none'}|${row.sex ?? '-'}`;

export function buildGroups(
	rows: TransferAnimalRow[],
	chosen: Set<number>,
	targets: Record<number, string>,
	categories: AnimalCategory[]
): TransferGroup[] {
	const groups = new Map<string, TransferGroup>();

	rows.filter((row) => row.tagged && chosen.has(row.id)).forEach((row) => {
		const key = groupKeyOf(row, targets);
		const pair = targetPairOf(row, targets);
		const group = groups.get(key) ?? {
			key,
			categoryId: pair?.categoryId ?? null,
			subcategoryId: pair?.subcategoryId ?? null,
			sex: row.sex,
			label: [
				labelOfPair(categories, pair?.categoryId, pair?.subcategoryId) ?? 'Sin categoría',
				row.sex ? SEX_GROUP[row.sex] : null
			]
				.filter(Boolean)
				.join(' · '),
			caravanIds: []
		};
		group.caravanIds.push(row.id);
		groups.set(key, group);
	});

	return [...groups.values()].sort(
		(a, b) => b.caravanIds.length - a.caravanIds.length || a.label.localeCompare(b.label)
	);
}

/**
 * The types of the activity that receive every pair, best first: the closest fit, then the most
 * specific (the one that receives fewer categories). Types that fit equally form one tier.
 */
function rankedTiers(batchTypes: BatchType[], activityId: number | null, pairs: Pair[]): BatchType[][] {
	if (pairs.length === 0) return [];

	const claimed = claimedSubcategories(batchTypes);
	const scored = batchTypes
		.filter((t) => activityId === null || t.activity_id == null || t.activity_id === activityId)
		.map((type) => {
			const fits = pairs.map((p) => fit(type, p, claimed));

			return fits.some((f) => f === 0)
				? null
				: { type, exact: fits.reduce((a, b) => a + b, 0), breadth: type.accepted_categories?.length ?? 0 };
		})
		.filter((s): s is { type: BatchType; exact: number; breadth: number } => s !== null)
		.sort((a, b) => b.exact - a.exact || a.breadth - b.breadth);

	const tiers: BatchType[][] = [];
	scored.forEach((s, i) => {
		const prev = scored[i - 1];

		if (prev && prev.exact === s.exact && prev.breadth === s.breadth) tiers[tiers.length - 1].push(s.type);
		else tiers.push([s.type]);
	});

	return tiers;
}

export const pairsOf = (groups: TransferGroup[]): Pair[] =>
	groups
		.filter((g) => g.categoryId != null)
		.map((g) => ({ categoryId: g.categoryId as number, subcategoryId: g.subcategoryId, sex: g.sex }));

/** Whether a batch may receive animals of these categories: its type takes them, or it is a general one. */
export function batchAccepts(batchTypes: BatchType[], batch: ActivityBatch, groups: TransferGroup[]): boolean {
	return batchTypeAccepts(batchTypes, batch.batchTypeId, pairsOf(groups));
}

/** Whether the batch's type names the categories (it is not a general one): listed first. */
export function isTypedFor(batchTypes: BatchType[], batch: ActivityBatch): boolean {
	return Boolean(batchTypes.find((t) => t.id === batch.batchTypeId)?.accepted_categories?.length);
}

/** The best type for a batch created for these groups, in any activity: its id and activity. */
export function bestBatchType(batchTypes: BatchType[], groups: TransferGroup[]): BatchType | undefined {
	const best = rankedTiers(batchTypes, null, pairsOf(groups)).find((tier) =>
		tier.some((t) => (t.accepted_categories?.length ?? 0) > 0)
	);

	return best?.length === 1 ? best[0] : undefined;
}

/** A group of one animal, to ask the same questions about a single row. */
export function groupOfRow(row: TransferAnimalRow, targets: Record<number, string>): TransferGroup {
	const pair = targetPairOf(row, targets);

	return {
		key: groupKeyOf(row, targets),
		categoryId: pair?.categoryId ?? null,
		subcategoryId: pair?.subcategoryId ?? null,
		sex: row.sex,
		label: '',
		caravanIds: [row.id]
	};
}

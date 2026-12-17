import type {
	BatchWeighingEntry,
	PaddockWeighingCompositionRow,
	RegisterPaddockWeighingPayload
} from '@/core/weighing/domain/entities/Weighing';
import {
	BatchWeighingFormState,
	filledCategories,
	rowCategoryKey,
	toBatchWeighingPayload,
	toGroupInput,
	WeighingSheetCategory
} from '../batch-weighing/batchWeighingFormModel';
import { categorySexLabel } from '@/core/weighing/domain/rules/categorySexLabel';

/** A row of a paddock weighing: one category of one batch, or of several batches weighed together. */
export interface PaddockSheetRow extends WeighingSheetCategory {
	key: string;
	batch_ids: number[];
}

/** A category grazing in two or more batches: it may have gone through the chute as one group. */
export interface SharedCategory {
	key: string;
	name: string;
	batches: { name: string; averageKg: number | null }[];
	/** Their current averages differ enough that one figure would be false for both. */
	farApart: boolean;
}

/** Above this gap between current averages, weighing them together deserves a second look. */
const FAR_APART_RATIO = 1.15;

/** What may go through together across batches: one category, or one sex of a category of both. */
const categoryOf = (row: Pick<PaddockWeighingCompositionRow, 'category_id' | 'sex'>) =>
	`${row.category_id ?? 'none'}:${row.sex ?? ''}`;
const categoryName = (row: PaddockWeighingCompositionRow) => categorySexLabel(row.category_name, row.sex);

/**
 * The composition with the sexes of a category merged back into one row per batch, for the
 * categories whose males and females the operator says went through together.
 */
export function mergeSexes(
	rows: PaddockWeighingCompositionRow[],
	sexesTogether: Set<string>
): PaddockWeighingCompositionRow[] {
	const merged: PaddockWeighingCompositionRow[] = [];

	rows.forEach((row) => {
		if (!row.sex || !sexesTogether.has(String(row.category_id ?? 'none'))) {
			merged.push(row);
			return;
		}

		const index = merged.findIndex(
			(r) => r.batch_id === row.batch_id && r.category_id === row.category_id && r.sex === null
		);

		if (index < 0) {
			merged.push({ ...row, sex: null });
			return;
		}

		const other = merged[index];
		const weighed = other.weighed + row.weighed;
		const mass = (other.average_kg ?? 0) * other.weighed + (row.average_kg ?? 0) * row.weighed;
		merged[index] = {
			...other,
			heads: other.heads + row.heads,
			weighed,
			average_kg: weighed > 0 ? Math.round((mass / weighed) * 10) / 10 : null
		};
	});

	return merged;
}

/** Splitting or merging a category by sex leaves what was typed for its rows without a row. */
export function dropSexRows(form: BatchWeighingFormState, categoryId: string): Partial<BatchWeighingFormState> {
	const belongs = (key: string) => key.includes(`:${categoryId}:`);
	return {
		averages: Object.fromEntries(Object.entries(form.averages).filter(([key]) => !belongs(key))),
		groups: form.groups.map((g) => (belongs(g.categoryKey) ? { ...g, categoryKey: '' } : g))
	};
}

function byCategory(rows: PaddockWeighingCompositionRow[]) {
	const groups = new Map<string, PaddockWeighingCompositionRow[]>();
	rows.forEach((row) => groups.set(categoryOf(row), [...(groups.get(categoryOf(row)) ?? []), row]));
	return groups;
}

export function sharedCategories(rows: PaddockWeighingCompositionRow[]): SharedCategory[] {
	return [...byCategory(rows).entries()]
		.filter(([, batches]) => batches.length > 1)
		.map(([key, batches]) => {
			const averages = batches.map((b) => b.average_kg).filter((kg): kg is number => kg !== null && kg > 0);
			return {
				key,
				name: categoryName(batches[0]),
				batches: batches.map((b) => ({ name: b.batch_name, averageKg: b.average_kg })),
				farApart: averages.length > 1 && Math.max(...averages) / Math.min(...averages) > FAR_APART_RATIO
			};
		});
}

/**
 * The rows of the sheet: each category of each batch on its own, unless the operator says that
 * category of several batches went through together, which makes it one row covering them all.
 */
export function toSheetRows(rows: PaddockWeighingCompositionRow[], together: Set<string>): PaddockSheetRow[] {
	const groups = byCategory(rows);
	const sheet: PaddockSheetRow[] = [];

	rows.forEach((row) => {
		const category = categoryOf(row);
		const group = groups.get(category) ?? [row];

		if (together.has(category) && group.length > 1) {
			if (sheet.some((r) => r.key === `together:${category}`)) return;

			const weighed = group.reduce((sum, b) => sum + b.weighed, 0);
			const mass = group.reduce((sum, b) => sum + (b.average_kg ?? 0) * b.weighed, 0);
			sheet.push({
				key: `together:${category}`,
				batch_ids: group.map((b) => b.batch_id),
				category_id: row.category_id,
				sex: row.sex,
				name: `${categoryName(row)} · ${group.map((b) => b.batch_name).join(' + ')}`,
				count: group.reduce((sum, b) => sum + b.heads, 0),
				weighed_count: weighed,
				average_weight: weighed > 0 ? Math.round((mass / weighed) * 10) / 10 : null
			});
			return;
		}

		sheet.push({
			key: `${row.batch_id}:${category}`,
			batch_ids: [row.batch_id],
			category_id: row.category_id,
			sex: row.sex,
			name: `${row.batch_name} · ${categoryName(row)}`,
			count: row.heads,
			weighed_count: row.weighed,
			average_weight: row.average_kg
		});
	});

	return sheet;
}

/** What was typed for a category that now forms other rows no longer belongs to any. */
export function dropCategory(form: BatchWeighingFormState, category: string): Partial<BatchWeighingFormState> {
	const belongs = (key: string) => key.endsWith(`:${category}`);
	return {
		averages: Object.fromEntries(Object.entries(form.averages).filter(([key]) => !belongs(key))),
		groups: form.groups.map((g) => (belongs(g.categoryKey) ? { ...g, categoryKey: '' } : g))
	};
}

export function toPaddockWeighingPayload(
	form: BatchWeighingFormState,
	entry: BatchWeighingEntry,
	rows: PaddockSheetRow[]
): RegisterPaddockWeighingPayload {
	const {
		batch_id: _batch,
		averages: _averages,
		groups: _groups,
		...header
	} = toBatchWeighingPayload(0, form, entry, rows);
	const rowOf = (key: string) => rows.find((r) => r.key === key);

	return {
		...header,
		...(entry === 'BY_CATEGORY'
			? {
					averages: (filledCategories(form, rows) as PaddockSheetRow[]).map((row) => ({
						batch_ids: row.batch_ids,
						category_id: row.category_id,
						...(row.sex ? { sex: row.sex } : {}),
						head_count: row.count,
						average_weight: Number(form.averages[row.key])
					}))
				}
			: {
					groups: form.groups.map((group) => ({
						...toGroupInput(group, rows),
						batch_ids: rowOf(rowCategoryKey(group, rows))?.batch_ids ?? []
					}))
				})
	};
}

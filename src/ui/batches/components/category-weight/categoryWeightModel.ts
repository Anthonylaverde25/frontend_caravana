import { darken, lighten } from '@mui/material/styles';
import type { BatchCategoryWeightPoint } from '@/core/batches/domain/entities/BatchOverview';
import { categorySexLabel } from '@/core/weighing/domain/rules/categorySexLabel';

export interface CategoryCurve {
	key: string;
	categoryId: number | null;
	/** The category alone; `name` adds the sex when the curve is of one. */
	categoryName: string;
	name: string;
	headCount: number;
	color: string;
	/** Oldest first. */
	points: BatchCategoryWeightPoint[];
}

/** Validated with the dataviz palette script, light against #fcfcfb and dark against #1a1a19. */
const SERIES_LIGHT = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6'];
const SERIES_DARK = ['#3987e5', '#d95926', '#199e70', '#c98500', '#d55181', '#008300', '#9085e9'];
const NO_CATEGORY_COLOR = '#8a8984';

/** A category keeps its color in every batch and whatever else is on the chart. */
export function categoryColor(categoryId: number | null, dark: boolean): string {
	if (categoryId === null) return NO_CATEGORY_COLOR;

	const series = dark ? SERIES_DARK : SERIES_LIGHT;

	return series[(categoryId - 1) % series.length];
}

/** Two tones of the category's color, apart in lightness: males the darker one, females the lighter. */
export function categorySexColor(categoryId: number | null, sex: 'M' | 'H', dark: boolean): string {
	const color = categoryColor(categoryId, dark);

	if (sex === 'M') return dark ? color : darken(color, 0.4);

	return lighten(color, dark ? 0.5 : 0.25);
}

/** Read as a local day: as UTC, a date prints as the day before west of Greenwich. */
export const dayToTime = (date: string) => new Date(`${date.slice(0, 10)}T00:00:00`).getTime();

export const formatDay = (date: string) => {
	const [year, month, day] = date.slice(0, 10).split('-');

	return `${day}/${month}/${year}`;
};

export const formatWeight = (value: number, digits = 1) =>
	value.toLocaleString('es-AR', { maximumFractionDigits: digits });

/**
 * One curve per category, and per sex in the calves, heaviest first: the order of the lines on the
 * chart, top to bottom.
 */
export function buildCategoryCurves(points: BatchCategoryWeightPoint[], dark: boolean): CategoryCurve[] {
	const curves = new Map<string, CategoryCurve>();
	const sexesOf = (categoryId: number | null) =>
		new Set(points.filter((point) => point.category_id === categoryId).map((point) => point.sex)).size;

	points.forEach((point) => {
		const key = `${point.category_id ?? 'none'}${point.sex ? `:${point.sex}` : ''}`;
		const curve = curves.get(key) ?? {
			key,
			categoryId: point.category_id,
			categoryName: point.category_name ?? 'Sin categoría',
			name: categorySexLabel(point.category_name, point.sex),
			headCount: point.head_count,
			color:
				point.sex && sexesOf(point.category_id) > 1
					? categorySexColor(point.category_id, point.sex, dark)
					: categoryColor(point.category_id, dark),
			points: []
		};

		curve.points.push(point);
		curves.set(key, curve);
	});

	const lastWeight = (curve: CategoryCurve) => curve.points[curve.points.length - 1].average_weight;

	return [...curves.values()].sort((a, b) => lastWeight(b) - lastWeight(a));
}

/** Every day any category was weighed, oldest first. */
export const weighingDays = (points: BatchCategoryWeightPoint[]) =>
	[...new Set(points.map((point) => point.weighing_date))].sort();

/** Where a category stood on a day: its point of that day or, if not weighed then, its last one. */
export function pointAsOf(curve: CategoryCurve, day: string): BatchCategoryWeightPoint | null {
	return [...curve.points].reverse().find((point) => point.weighing_date <= day) ?? null;
}

export interface CategoryTotal {
	name: string;
	weighed: number;
	heads: number;
	kilos: number;
	average: number;
}

/** The categories drawn as two curves (calves), whole again: their kilos and their average on a day. */
export function categoryTotalsAsOf(curves: CategoryCurve[], day: string): CategoryTotal[] {
	const byCategory = new Map<number | null, CategoryCurve[]>();
	curves.forEach((curve) => byCategory.set(curve.categoryId, [...(byCategory.get(curve.categoryId) ?? []), curve]));

	return [...byCategory.values()].flatMap((group) => {
		const points = group.map((curve) => pointAsOf(curve, day)).filter((point) => point !== null);

		if (points.length < 2) return [];

		const weighed = points.reduce((sum, point) => sum + point.weighed_count, 0);
		const kilos = massAsOf(group, day);

		return [
			{
				name: group[0].categoryName,
				weighed,
				heads: points.reduce((sum, point) => sum + point.head_count, 0),
				kilos,
				average: kilos / weighed
			}
		];
	});
}

/** The kilos of the animals weighed so far on a day: mass adds up where averages do not. */
export function massAsOf(curves: CategoryCurve[], day: string): number {
	return curves.reduce((sum, curve) => {
		const point = pointAsOf(curve, day);

		return point ? sum + point.average_weight * point.weighed_count : sum;
	}, 0);
}

/**
 * Whether a curve has a stretch between weighings of a different number of animals. There the line
 * moves because the set changed, not because anybody gained or lost weight, so it is drawn dashed.
 */
export const hasChangedWeighedCount = (curves: CategoryCurve[]) =>
	curves.some((curve) =>
		curve.points.some((point, index) => index > 0 && curve.points[index - 1].weighed_count !== point.weighed_count)
	);

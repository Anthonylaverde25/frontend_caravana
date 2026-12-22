import type { BatchCategoryCount } from '@/core/batches/domain/entities/BatchOverview';
import type { PaddockOccupancy, PaddockWeightFigures } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { restTargetLabel } from '@/core/paddocks/domain/rules/paddockMapRules';
import { formatDate, formatHa, sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';
import type { HerdFigure } from '@/ui/herd/components/detail/summary/HerdFigureGrid';
import { EMPTY_VALUE, formatKg } from '@/ui/herd/utils/herdFormat';
import { headsHint } from '../occupancy/servingBullsText';

/** Head and weighed head over every category: how much of the paddock its kilos describe. */
export const weighedHeads = (paddock: PaddockOccupancy) =>
	paddock.categoryWeights.reduce(
		(sum, category) => ({ heads: sum.heads + category.heads, weighed: sum.weighed + category.weighed }),
		{ heads: 0, weighed: 0 }
	);

const capitalized = (text: string) => `${text[0].toUpperCase()}${text.slice(1)}`;

/** The figures at the top of the paddock page; the load only with declared hectares. */
export function paddockFigures(paddock: PaddockOccupancy): HerdFigure[] {
	if (!paddock.isOccupied) {
		const target = restTargetLabel(paddock);

		return [
			{ label: 'Cabezas', value: '0', hint: 'Sin lotes' },
			{
				label: 'Descanso',
				value: paddock.daysResting === null ? EMPTY_VALUE : capitalized(sinceLabel(paddock.daysResting)),
				hint: paddock.daysResting === null ? 'Sin uso registrado' : target ? capitalized(target) : ''
			}
		];
	}

	const { weighed } = weighedHeads(paddock);

	return [
		{ label: 'Cabezas', value: paddock.heads.toLocaleString('es-AR'), hint: headsHint(paddock) },
		{
			label: 'Kilos en pie',
			value: formatKg(paddock.totalKg || null, 0),
			hint:
				weighed > 0 ? `Sobre ${weighed} ${weighed === 1 ? 'cabeza pesada' : 'cabezas pesadas'}` : 'Sin pesadas'
		},
		...(paddock.headsPerHa === null
			? []
			: [
					{
						label: 'Carga',
						value: `${paddock.headsPerHa.toLocaleString('es-AR')} cab/ha`,
						hint: `Sobre ${formatHa(paddock.areaHa)} declaradas`
					}
				]),
		{
			label: 'Ocupación',
			value: capitalized(sinceLabel(paddock.daysOccupied ?? 0)),
			hint: paddock.occupiedSince ? `Desde el ${formatDate(paddock.occupiedSince)}` : ''
		}
	];
}

const weights = (figures: PaddockWeightFigures) => ({
	count: figures.heads,
	weighed_count: figures.weighed,
	average_weight: figures.averageKg,
	total_weight: figures.totalKg
});

/** The categories of the paddock in the shape of the batch composition, to share its table. */
export const paddockCategories = (paddock: PaddockOccupancy): BatchCategoryCount[] =>
	paddock.categoryWeights.map((category) => ({
		category_id: category.categoryId,
		name: category.name,
		...weights(category),
		sexes: category.sexes?.map((part) => ({ sex: part.sex, ...weights(part) })) ?? null
	}));

/** Females and males of the batches here; the visiting bulls are told apart, in the service line. */
export function paddockSexes(paddock: PaddockOccupancy): { females: number; males: number } {
	const females = paddock.batches.reduce((sum, batch) => sum + batch.females, 0);

	return { females, males: Math.max(0, paddock.heads - paddock.bullsServingHere.length - females) };
}

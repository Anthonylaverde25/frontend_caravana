import type { BatchCategoryCount } from '@/core/batches/domain/entities/BatchOverview';
import type { PaddockOccupancy, PaddockWeightFigures } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { forageNames, sinceText } from '@/core/paddocks/domain/rules/paddockCoverRules';
import {
	isReadyToGraze,
	nextActionLabel,
	restTargetLabel,
	standingCrop
} from '@/core/paddocks/domain/rules/paddockMapRules';
import { daysLabel, formatDate, formatHa, sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';
import type { HerdFigure } from '@/ui/herd/components/detail/summary/HerdFigureGrid';
import { formatKg } from '@/ui/herd/utils/herdFormat';

/** Head and weighed head over every category: how much of the paddock its kilos describe. */
export const weighedHeads = (paddock: PaddockOccupancy) =>
	paddock.categoryWeights.reduce(
		(sum, category) => ({ heads: sum.heads + category.heads, weighed: sum.weighed + category.weighed }),
		{ heads: 0, weighed: 0 }
	);

const capitalized = (text: string) => `${text[0].toUpperCase()}${text.slice(1)}`;
const countOf = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "3 lotes y 2 toros", or "10 lotes" when nobody else is in. */
export function headsHint({ batches, bullsServingHere: { length: bulls } }: PaddockOccupancy): string {
	return bulls > 0
		? `${countOf(batches.length, 'lote', 'lotes')} y ${countOf(bulls, 'toro', 'toros')}`
		: countOf(batches.length, 'lote', 'lotes');
}

/** The figures of a paddock with animals: how long, how many, how loaded and how heavy. */
export function occupiedFigures(paddock: PaddockOccupancy): (HerdFigure & { key: 'days' | 'heads' | 'load' | 'kg' })[] {
	const { heads, weighed } = weighedHeads(paddock);

	return [
		{
			key: 'days',
			label: 'Ocupación',
			value: capitalized(sinceLabel(paddock.daysOccupied ?? 0)),
			hint: paddock.occupiedSince ? `Desde el ${formatDate(paddock.occupiedSince)}` : ''
		},
		{ key: 'heads', label: 'Cabezas', value: paddock.heads.toLocaleString('es-AR'), hint: headsHint(paddock) },
		...(paddock.headsPerHa === null
			? []
			: [
					{
						key: 'load' as const,
						label: 'Carga',
						value: `${paddock.headsPerHa.toLocaleString('es-AR')} cab/ha`,
						hint: `Sobre ${formatHa(paddock.areaHa)}`
					}
				]),
		...(heads === 0
			? []
			: [
					{
						key: 'kg' as const,
						label: 'Kilos en pie',
						value: weighed > 0 ? formatKg(paddock.totalKg || null, 0) : 'Sin pesar',
						muted: weighed === 0,
						hint: weighed > 0 ? `${weighed} de ${heads} pesadas` : ''
					}
				])
	];
}

/** How the rest of an empty paddock goes, or the crop that takes it. */
export function restFigure(paddock: PaddockOccupancy): HerdFigure {
	const crop = standingCrop(paddock);

	if (crop) {
		return {
			label: 'Cultivo para cosecha',
			value: forageNames(crop) || 'Sin plantas cargadas',
			muted: true,
			hint: capitalized(sinceText(crop))
		};
	}

	const { daysResting: days, effectiveRestTargetDays: target } = paddock;

	return {
		label: target === null ? 'Vacío' : 'Descanso',
		value:
			days === null
				? 'Nunca tuvo lotes'
				: target === null
					? capitalized(sinceLabel(days))
					: `${days} de ${daysLabel(target)}`,
		muted: days === null,
		hint: [
			days !== null && paddock.lastLeftOn ? `Desde el ${formatDate(paddock.lastLeftOn)}` : null,
			restTargetLabel(paddock)
		]
			.filter((part): part is string => part !== null)
			.map(capitalized)
			.join(' · ')
	};
}

export interface PaddockAdvice {
	title: string;
	detail: string | null;
}

const MAX_ALTERNATIVES = 3;

/** A free paddock as a destination: "Potrero Sur (descansa 12 de 60 días)". */
function alternativeLabel(paddock: PaddockOccupancy): string {
	const { daysResting: days, effectiveRestTargetDays: target } = paddock;
	const notes = [
		isReadyToGraze(paddock)
			? 'listo'
			: days !== null && target !== null
				? `descansa ${days} de ${daysLabel(target)}`
				: null,
		paddock.waterlogging ? 'anegado en parte' : null
	].filter(Boolean);

	return notes.length > 0 ? `${paddock.name} (${notes.join(', ')})` : paddock.name;
}

/** What asks to take the animals out, with the paddocks that could receive them today; null for nothing. */
export function rotationAdvice(paddock: PaddockOccupancy, all: PaddockOccupancy[]): PaddockAdvice | null {
	const action = paddock.isOccupied ? nextActionLabel(paddock, null) : null;

	if (!action) return null;

	const free = all
		.filter((p) => p.kind === 'PASTURE' && !p.isOccupied && !standingCrop(p) && p.waterlogging?.extent !== 'TOTAL')
		.sort(
			(a, b) =>
				Number(isReadyToGraze(b)) - Number(isReadyToGraze(a)) || (b.daysResting ?? 0) - (a.daysResting ?? 0)
		);
	const names = free.slice(0, MAX_ALTERNATIVES).map(alternativeLabel);
	const more = free.length - names.length;

	return {
		title: action.replace(/\.$/, ''),
		detail:
			names.length === 0
				? 'Hoy no hay otro potrero libre.'
				: `Libres hoy: ${names.join(', ')}${more > 0 ? ` y ${more} más` : ''}.`
	};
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

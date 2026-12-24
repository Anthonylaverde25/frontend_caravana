import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { coverTitle, forageNames, sinceText } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { restTargetLabel, standingCrop } from '@/core/paddocks/domain/rules/paddockMapRules';
import { daysLabel, daysSince, formatDate, formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { dryHectares } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import { formatDepth, formatSalinity, waterTableChange } from '@/core/paddocks/domain/rules/paddockWaterTableRules';
import { headsHint, weighedHeads } from './paddockProfileModel';

/** One card of «Hoy»: what it is, its value with the unit apart, and one line. */
export interface TodayCard {
	label: string;
	value: string;
	unit?: string;
	note?: string | null;
	/** Nothing recorded: told in grey. */
	muted?: boolean;
}

const number = (value: number, digits = 0) => value.toLocaleString('es-AR', { maximumFractionDigits: digits });
const capitalized = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

/** "35" and "días" apart; "Hoy" on the first day. */
const daysFigure = (days: number) =>
	days === 0 ? { value: 'Hoy' } : { value: number(days), unit: daysLabel(days).split(' ')[1] };

/** "0,95 m" with its unit apart. */
function measure(text: string) {
	const [value, unit] = text.split(' ');

	return { value, unit };
}

function loadCard(paddock: PaddockOccupancy): TodayCard | null {
	if (paddock.headsPerHa === null) return null;

	const dry = dryHectares(paddock.waterlogging, paddock.areaHa);

	return {
		label: 'Carga',
		value: number(paddock.headsPerHa, 2),
		unit: 'cab/ha',
		note: dry ? `${number(paddock.heads / dry, 2)} sin lo anegado` : `Sobre ${formatHa(paddock.areaHa)}`
	};
}

function kilosCard(paddock: PaddockOccupancy): TodayCard | null {
	const { heads, weighed } = weighedHeads(paddock);
	const area = Number(paddock.areaHa ?? 0);

	if (heads === 0) return null;

	if (weighed === 0) {
		return { label: 'Kilos en pie', value: 'Sin pesar', muted: true, note: `${number(heads)} cabezas` };
	}

	const total = paddock.totalKg ?? 0;

	return {
		label: 'Kilos en pie',
		value: number(total),
		unit: 'kg',
		// Per hectare only when it tells every animal.
		note:
			weighed < heads
				? `${weighed} de ${heads} pesadas`
				: area > 0
					? `${number(total / area)} kg por hectárea`
					: 'Todas pesadas'
	};
}

/** How the rest of an empty paddock goes, or the crop that takes it. */
function restCard(paddock: PaddockOccupancy): TodayCard {
	const crop = standingCrop(paddock);

	if (crop) {
		return {
			label: 'Cultivo para cosecha',
			value: forageNames(crop) || 'Sin plantas cargadas',
			muted: crop.forages.length === 0,
			note: capitalized(sinceText(crop))
		};
	}

	const { daysResting: days, effectiveRestTargetDays: target, lastLeftOn } = paddock;

	if (days === null)
		return {
			label: 'Descanso',
			value: 'Nunca tuvo lotes',
			muted: true,
			note: capitalized(restTargetLabel(paddock) ?? '')
		};

	return {
		label: target === null ? 'Vacío' : 'Descanso',
		...(target === null ? daysFigure(days) : { value: number(days), unit: `de ${daysLabel(target)}` }),
		note: lastLeftOn ? `Desde el ${formatDate(lastLeftOn)}` : null
	};
}

function landUseCard({ currentCover: cover }: PaddockOccupancy): TodayCard {
	return {
		label: 'Uso del suelo',
		value: cover ? coverTitle(cover) : 'Sin cargar',
		muted: !cover,
		note: cover ? capitalized(sinceText(cover)) : 'Qué tiene sembrado'
	};
}

function waterCard({ waterlogging: water, waterloggingTendency: tendency, areaHa }: PaddockOccupancy): TodayCard {
	const label = 'Anegamiento';

	if (!water) {
		const times = tendency?.times ?? 0;

		return {
			label,
			value: 'Sin agua',
			note: times > 0 ? `Se anegó ${times} ${times === 1 ? 'vez' : 'veces'}` : 'Sin anegamientos cargados'
		};
	}

	const note = water.days === 0 ? 'Desde hoy' : `Hace ${daysLabel(water.days)}`;
	const area = formatHa(water.areaHa);

	if (!area) return { label, value: water.extent === 'TOTAL' ? 'Todo' : 'Una parte', note };

	const [hectares, unit] = area.split(' ');

	return { label, value: hectares, unit: areaHa ? `de ${formatHa(areaHa)}` : unit, note };
}

function depthCard({ waterTable: reading }: PaddockOccupancy): TodayCard {
	if (!reading) return { label: 'Napa', value: 'Sin medir', muted: true, note: 'A cuántos metros está' };

	const change = waterTableChange(reading);
	const days = reading.previousMeasuredOn ? daysSince(reading.previousMeasuredOn) - daysSince(reading.measuredOn) : 0;

	return {
		label: 'Napa',
		...(Number(reading.depthM) === 0 ? { value: 'En la superficie' } : measure(formatDepth(reading.depthM))),
		note: change && days > 0 ? `${change} en ${daysLabel(days)}` : `Medida el ${formatDate(reading.measuredOn)}`
	};
}

function salinityCard({ waterTableSalinity: sample }: PaddockOccupancy): TodayCard {
	return {
		label: 'Salinidad de la napa',
		...(sample ? measure(formatSalinity(sample.salinityDsM)) : { value: 'Sin medir', muted: true }),
		note: sample ? sample.levelLabel : 'Cuánta sal tiene'
	};
}

/** «Hoy» in the summary: the animals while there are any; the rest and the land while there are none. */
export function summaryCards(paddock: PaddockOccupancy): TodayCard[] {
	if (!paddock.isOccupied) {
		if (paddock.kind === 'PEN') return [restCard(paddock)];

		return [
			restCard(paddock),
			// The crop already tells the use.
			standingCrop(paddock) ? salinityCard(paddock) : landUseCard(paddock),
			waterCard(paddock),
			depthCard(paddock)
		];
	}

	return [
		{
			label: 'Ocupación',
			...daysFigure(paddock.daysOccupied ?? 0),
			note: paddock.occupiedSince ? `Desde el ${formatDate(paddock.occupiedSince)}` : null
		},
		{ label: 'Cabezas', value: number(paddock.heads), note: headsHint(paddock) },
		loadCard(paddock),
		kilosCard(paddock)
	].filter((card): card is TodayCard => card !== null);
}

/** «Hoy» in «Suelo y agua». */
export const landCards = (paddock: PaddockOccupancy): TodayCard[] => [
	landUseCard(paddock),
	waterCard(paddock),
	depthCard(paddock),
	salinityCard(paddock)
];

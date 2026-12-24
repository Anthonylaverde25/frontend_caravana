import type { PaddockCover } from '@/core/paddocks/domain/entities/PaddockCover';
import type { PaddockWaterlogging } from '@/core/paddocks/domain/entities/PaddockWaterlogging';
import type { PaddockWaterTableReading } from '@/core/paddocks/domain/entities/PaddockWaterTable';
import { coverTitle } from '@/core/paddocks/domain/rules/paddockCoverRules';
import { formatDate, formatHa, sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';
import { EXTENT_LABEL, MONTHS } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import { formatDepth } from '@/core/paddocks/domain/rules/paddockWaterTableRules';

const DAY = 86_400_000;
const dayOf = (iso: string) => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) / DAY;
const dateOf = (day: number) => new Date(day * DAY);
const monthStart = (day: number, monthsLater = 0) =>
	Date.UTC(dateOf(day).getUTCFullYear(), dateOf(day).getUTCMonth() + monthsLater, 1) / DAY;

export type WaterPeriod = 'HALF' | 'YEAR' | 'ALL';

export const WATER_PERIOD_LABEL: Record<WaterPeriod, string> = { HALF: '6 meses', YEAR: '12 meses', ALL: 'Todo' };

/** Positions are percentages: left to right in time, top (the ground) to bottom in depth. */
export interface WaterChartPoint {
	id: number;
	left: number;
	top: number;
	value: string;
	day: string;
	isLast: boolean;
	/** Null when there is no room to write it. */
	label: 'above' | 'below' | null;
}

export interface WaterChartFlood {
	id: number;
	left: number;
	width: number;
	/** Of the paddock, 0 to 1; null when nobody said how much. */
	share: number | null;
	title: string;
	label: string;
	shortLabel: string;
	hasRoom: boolean;
}

/** What the paddock was used for meanwhile. */
export interface WaterChartUse {
	id: number;
	left: number;
	width: number;
	name: string;
	title: string;
	isCurrent: boolean;
}

export interface WaterChart {
	months: { left: number; label: string }[];
	depths: { top: number; label: string }[];
	/** The line, also from the reading before the period: it goes on from there. */
	line: { left: number; top: number }[];
	points: WaterChartPoint[];
	floods: WaterChartFlood[];
	uses: WaterChartUse[];
	/** The stretch where nobody had measured yet. */
	unmeasured: { width: number; label: string } | null;
}

interface Records {
	readings: PaddockWaterTableReading[];
	waterloggings: PaddockWaterlogging[];
	covers: PaddockCover[];
	paddockHa: string | null;
	todayIso: string;
}

const startOf = (period: WaterPeriod, { readings, waterloggings, todayIso }: Records): number => {
	const today = dayOf(todayIso);

	if (period !== 'ALL') return monthStart(today, period === 'HALF' ? -5 : -11);

	return monthStart(
		Math.min(today, ...readings.map((r) => dayOf(r.measuredOn)), ...waterloggings.map((w) => dayOf(w.startedOn)))
	);
};

/** The periods worth offering: a longer one only when it shows something more. */
export function waterPeriods(records: Records): WaterPeriod[] {
	const first = startOf('ALL', records);
	const periods: WaterPeriod[] = ['HALF'];

	if (first < startOf('HALF', records)) periods.push('YEAR');

	if (first < startOf('YEAR', records)) periods.push('ALL');

	return periods;
}

/** The shortest period with two readings to compare. */
export const defaultPeriod = (records: Records): WaterPeriod =>
	waterPeriods(records).find(
		(period) => records.readings.filter((r) => dayOf(r.measuredOn) >= startOf(period, records)).length > 1
	) ?? waterPeriods(records).at(-1);

/** The ones that can be written without touching: the first of the list have priority. */
function spaced<T extends { id: number; left: number }>(items: T[], gap: number): Set<number> {
	const kept: T[] = [];

	items.forEach((item) => {
		if (kept.every((other) => Math.abs(other.left - item.left) >= gap)) kept.push(item);
	});

	return new Set(kept.map((item) => item.id));
}

function monthTicks(start: number, end: number, narrow: boolean) {
	const starts: number[] = [];

	for (let month = start; month < end; month = monthStart(month, 1)) starts.push(month);

	const withYear = starts.length > 12;
	const every = Math.ceil(starts.length / (narrow ? (withYear ? 3 : 6) : withYear ? 8 : 12));

	return starts
		.map((month) => ({ month, left: ((month - start) / (end - start)) * 100 }))
		.filter(({ left }, index) => index % every === 0 && left < (narrow && withYear ? 82 : 95))
		.map(({ month, left }) => ({
			left,
			label: `${MONTHS[dateOf(month).getUTCMonth()].slice(0, 3)}${withYear ? ` ${dateOf(month).getUTCFullYear()}` : ''}`
		}));
}

/** The water table under the ground and the waterloggings over it, on one time axis. */
export function waterChart(period: WaterPeriod, records: Records, narrow: boolean): WaterChart {
	const today = dayOf(records.todayIso);
	const start = startOf(period, records);
	const end = monthStart(today, 1);
	const at = (day: number) => ((day - start) / (end - start)) * 100;
	const all = records.readings
		.map((reading) => ({ ...reading, on: dayOf(reading.measuredOn), depth: Number(reading.depthM) }))
		.sort((a, b) => a.on - b.on);
	const earlier = all.filter((r) => r.on < start).at(-1);
	const shown = all.filter((r) => r.on >= start);
	const drawn = earlier ? [earlier, ...shown] : shown;
	const deepest = Math.max(1, Math.ceil(Math.max(0, ...drawn.map((r) => r.depth)) * 1.15 * 2) / 2);
	const step = Math.max(1, Math.ceil(deepest / 5));
	const placed = shown.map((r) => ({ ...r, left: at(r.on), top: (r.depth / deepest) * 100 }));
	const byDepth = [...placed].sort((a, b) => b.depth - a.depth);
	const written = spaced(
		// The last, the deepest and the highest: the others are read against the scale.
		[placed.at(-1), byDepth[0], byDepth.at(-1)].filter(Boolean),
		narrow ? 15 : 7
	);
	const floods = records.waterloggings
		.map((water) => ({ ...water, from: dayOf(water.startedOn), to: water.endedOn ? dayOf(water.endedOn) : today }))
		.filter((water) => water.to >= start)
		.sort((a, b) => b.from - a.from)
		.map((water) => {
			const left = at(Math.max(start, water.from));
			const total = water.extent === 'TOTAL';
			const area = formatHa(total ? records.paddockHa : water.areaHa);
			const paddock = formatHa(records.paddockHa);
			const partial = area && paddock ? `${area.replace(' ha', '')} de ${paddock}` : (area ?? 'Una parte');

			return {
				id: water.id,
				left,
				width: Math.max(0.6, at(water.to) - left),
				share: total
					? 1
					: water.areaHa !== null && Number(records.paddockHa) > 0
						? Math.min(1, Number(water.areaHa) / Number(records.paddockHa))
						: null,
				title: `${EXTENT_LABEL[water.extent]} con agua, ${formatDate(water.startedOn)} a ${water.endedOn ? formatDate(water.endedOn) : 'hoy'}`,
				label: `${total ? 'Todo el potrero' : partial}, ${sinceLabel(water.days)}`,
				shortLabel: area ?? (total ? 'Todo' : 'Una parte')
			};
		});
	const floodRoom = spaced(floods, narrow ? 20 : 17);
	const firstLeft = placed.length > 0 ? placed[0].left : 100;

	return {
		months: monthTicks(start, end, narrow),
		depths: Array.from({ length: Math.floor(deepest / step) }, (_, index) => (index + 1) * step).map((metres) => ({
			top: (metres / deepest) * 100,
			label: `${metres} m`
		})),
		line: drawn.map((r) => ({ left: at(r.on), top: (r.depth / deepest) * 100 })),
		points: placed.map((r, index) => {
			const dips = placed[index - 1]?.depth < r.depth && placed[index + 1]?.depth < r.depth;

			return {
				id: r.id,
				left: r.left,
				top: r.top,
				value: formatDepth(r.depthM),
				day: formatDate(r.measuredOn),
				isLast: index === placed.length - 1,
				// Near the ground there is no room above; in a dip, the line itself is there.
				label: !written.has(r.id) ? null : r.top < 22 || (dips && r.top <= 80) ? 'below' : 'above'
			};
		}),
		floods: floods.map((flood) => ({ ...flood, hasRoom: floodRoom.has(flood.id) })),
		uses: records.covers
			.filter((cover) => cover.startedOn && (!cover.endedOn || dayOf(cover.endedOn) > start))
			.map((cover) => {
				const left = at(Math.max(start, dayOf(cover.startedOn)));
				const name = coverTitle(cover);

				return {
					id: cover.id,
					left,
					width: Math.max(0.6, at(cover.endedOn ? dayOf(cover.endedOn) : today) - left),
					name,
					title: `${name}, ${formatDate(cover.startedOn)} a ${cover.endedOn ? formatDate(cover.endedOn) : 'hoy'}`,
					isCurrent: cover.isCurrent
				};
			}),
		unmeasured:
			placed.length === 0
				? { width: 100, label: 'Sin mediciones en este período' }
				: !earlier && firstLeft > (narrow ? 30 : 12)
					? { width: firstLeft, label: 'Napa sin medir' }
					: null
	};
}

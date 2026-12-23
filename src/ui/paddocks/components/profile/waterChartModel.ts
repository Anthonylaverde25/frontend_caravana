import type { PaddockWaterlogging } from '@/core/paddocks/domain/entities/PaddockWaterlogging';
import type { PaddockWaterTableReading } from '@/core/paddocks/domain/entities/PaddockWaterTable';
import { daysLabel, formatDate, formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { EXTENT_LABEL, MONTHS } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import { formatDepth } from '@/core/paddocks/domain/rules/paddockWaterTableRules';

const DAY = 86_400_000;
const WINDOW_DAYS = 365;
const dayOf = (iso: string) => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) / DAY;
const monthStart = (day: number) => {
	const date = new Date(day * DAY);

	return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1) / DAY;
};
const nextMonth = (day: number) => monthStart(monthStart(day) + 32);
const monthName = (day: number) => MONTHS[new Date(day * DAY).getUTCMonth()];
const yearOf = (day: number) => new Date(day * DAY).getUTCFullYear();

/** Positions are percentages of the plot: left to right in time, top (the ground) to bottom in depth. */
export interface WaterChart {
	/** "junio a diciembre de 2026". */
	period: string;
	months: { left: number; label: string }[];
	depths: { top: number; label: string }[];
	points: { id: number; left: number; top: number; value: string; day: string; labelBelow: boolean }[];
	floods: { id: number; left: number; width: number; title: string; detail: string }[];
}

/** The water table and the waterloggings of the last year on one time axis; null without a depth to draw. */
export function waterChart(
	readings: PaddockWaterTableReading[],
	waterloggings: PaddockWaterlogging[],
	todayIso: string
): WaterChart | null {
	const today = dayOf(todayIso);
	const oldest = today - WINDOW_DAYS;
	const measured = readings
		.map((reading) => ({ ...reading, on: dayOf(reading.measuredOn), depth: Number(reading.depthM) }))
		.filter((reading) => reading.on >= oldest)
		.sort((a, b) => a.on - b.on);

	if (measured.length === 0) return null;

	const floods = waterloggings
		.map((water) => ({
			...water,
			from: Math.max(oldest, dayOf(water.startedOn)),
			to: water.endedOn ? dayOf(water.endedOn) : today
		}))
		.filter((water) => water.to >= oldest);
	const start = monthStart(Math.min(...measured.map((r) => r.on), ...floods.map((f) => f.from)));
	const span = Math.max(1, today - start);
	const at = (day: number) => ((day - start) / span) * 100;
	const deepest = Math.max(1, Math.ceil(Math.max(...measured.map((r) => r.depth)) * 1.15 * 2) / 2);
	const step = Math.max(1, Math.ceil(deepest / 5));
	const starts: number[] = [];

	for (let month = start; month <= today; month = nextMonth(month)) starts.push(month);

	// A label per month while they fit, otherwise every other one.
	const every = starts.length > 8 ? 2 : 1;
	const sameYear = yearOf(start) === yearOf(today);
	const first = `${monthName(start)}${sameYear ? '' : ` de ${yearOf(start)}`}`;
	const last = `${monthName(today)} de ${yearOf(today)}`;

	return {
		period: starts.length === 1 ? last : `${first} a ${last}`,
		months: starts
			.filter((month, index) => index % every === 0 && at(month) < 97)
			.map((month) => ({ left: at(month), label: monthName(month).slice(0, 3) })),
		depths: Array.from({ length: Math.floor(deepest / step) }, (_, index) => (index + 1) * step).map((metres) => ({
			top: (metres / deepest) * 100,
			label: `${metres} m`
		})),
		points: measured.map((r, index) => ({
			id: r.id,
			left: at(r.on),
			top: (r.depth / deepest) * 100,
			value: formatDepth(r.depthM),
			day: formatDate(r.measuredOn),
			// Near the ground there is no room above; in a dip, the line itself is there.
			labelBelow:
				r.depth / deepest < 0.12 ||
				(r.depth / deepest < 0.88 &&
					index > 0 &&
					index < measured.length - 1 &&
					measured[index - 1].depth < r.depth &&
					measured[index + 1].depth < r.depth)
		})),
		floods: floods.map((f) => ({
			id: f.id,
			left: at(f.from),
			width: Math.max(0.6, at(f.to) - at(f.from)),
			title: `${EXTENT_LABEL[f.extent]} con agua, ${formatDate(f.startedOn)} a ${f.endedOn ? formatDate(f.endedOn) : 'hoy'}`,
			detail: [f.extent === 'TOTAL' ? 'todo' : formatHa(f.areaHa), daysLabel(f.days)].filter(Boolean).join(', ')
		}))
	};
}

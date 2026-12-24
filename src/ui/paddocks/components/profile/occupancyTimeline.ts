import type { BatchPaddockStay } from '@/core/paddocks/domain/entities/BatchPaddockStay';
import { daysLabel, formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import { MONTHS } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';

const DAY = 86_400_000;
const dayOf = (iso: string) => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) / DAY;
const isoOf = (day: number) => new Date(day * DAY).toISOString().slice(0, 10);
const monthOf = (day: number) => new Date(day * DAY).getUTCMonth();
const monthStart = (day: number, monthsLater: number) =>
	Date.UTC(new Date(day * DAY).getUTCFullYear(), monthOf(day) + monthsLater, 1) / DAY;

const MAX_ROWS = 6;

export interface TimelineBar {
	key: number;
	left: number;
	width: number;
	days: string;
	title: string;
	isCurrent: boolean;
	/** The side with room to write its days; null when its neighbours leave none. */
	labelSide: 'left' | 'right' | null;
}

export interface OccupancyTimeline {
	months: { left: number; label: string }[];
	rows: { batchId: number; name: string; bars: TimelineBar[] }[];
	/** Batches of the period left out. */
	hidden: number;
	/** The longest time it was empty between two occupations. */
	longestRest: string | null;
}

/** "entre mayo y septiembre", "en mayo". */
const between = (from: number, to: number) =>
	monthOf(from) === monthOf(to)
		? `en ${MONTHS[monthOf(from)]}`
		: `entre ${MONTHS[monthOf(from)]} y ${MONTHS[monthOf(to)]}`;

function longestRest(stays: { from: number; to: number }[], start: number): string | null {
	const sorted = [...stays].sort((a, b) => a.from - b.from);
	let until = sorted[0]?.to ?? 0;
	let longest = { days: 0, from: 0, to: 0 };

	sorted.forEach(({ from, to }) => {
		if (from > start && from - until > longest.days) longest = { days: from - until, from: until, to: from };

		until = Math.max(until, to);
	});

	return longest.days > 0
		? `El descanso más largo fue de ${daysLabel(longest.days)}, ${between(longest.from, longest.to)}`
		: null;
}

interface Occupation {
	stay: BatchPaddockStay;
	from: number;
	to: number;
}

/** A batch that left and came back the same day never stopped being there: one bar. */
function joined(stays: Occupation[]): Occupation[] {
	return [...stays]
		.sort((a, b) => a.from - b.from || a.to - b.to)
		.reduce<Occupation[]>((done, next) => {
			const last = done.at(-1);

			if (!last || next.from > last.to) return [...done, next];

			return [...done.slice(0, -1), { stay: next.stay, from: last.from, to: Math.max(last.to, next.to) }];
		}, []);
}

/** Which batches were in the paddock over the last twelve months, a row each; null when none was. */
export function occupancyTimeline(
	stays: BatchPaddockStay[],
	todayIso: string,
	narrow = false
): OccupancyTimeline | null {
	const today = dayOf(todayIso);
	const start = monthStart(today, -11);
	const end = monthStart(today, 1);
	const at = (day: number) => ((day - start) / (end - start)) * 100;
	// In and out on the same day is passing through, not occupying it.
	const all: Occupation[] = stays
		.map((stay) => ({
			stay,
			from: dayOf(stay.enteredOn),
			to: stay.leftOn ? dayOf(stay.leftOn) : today
		}))
		.filter(({ stay, from, to }) => stay.isCurrent || to > from);
	/** Room its days take, in the same units. */
	const label = narrow ? 32 : 14;
	const byBatch = new Map<number, Occupation[]>();

	all.filter(({ to }) => to >= start).forEach((one) =>
		byBatch.set(one.stay.batchId, [...(byBatch.get(one.stay.batchId) ?? []), one])
	);

	const list = [...byBatch.values()]
		.map(joined)
		.sort((a, b) => b.at(-1).to - a.at(-1).to || a[0].from - b[0].from)
		.map((occupations) => {
			const { batchId, batchName } = occupations.at(-1).stay;
			const name = batchName ?? 'Un lote';
			const spans = occupations.map(({ from, to }) => ({ left: at(Math.max(from, start)), right: at(to) }));

			return {
				batchId,
				name,
				bars: occupations.map(({ stay, from, to }, index): TimelineBar => {
					const { left, right } = spans[index];
					const days = to === from ? 'desde hoy' : daysLabel(to - from);
					const isLast = index === spans.length - 1;
					const fitsRight = (spans[index + 1]?.left ?? 100) - right > label;
					// Half of the space may belong to the days of the bar before.
					// Beside the next bar they would read as the days of that one.
					const fitsLeft = isLast && left - (spans[index - 1]?.right ?? -label) > 2 * label;

					return {
						key: stay.id,
						left,
						width: Math.max(0.6, right - left),
						days,
						title: `${name}, ${formatDate(isoOf(from))} a ${stay.isCurrent ? 'hoy' : formatDate(isoOf(to))}: ${days}`,
						isCurrent: stay.isCurrent,
						labelSide: fitsRight ? 'right' : fitsLeft ? 'left' : null
					};
				})
			};
		});

	if (list.length === 0) return null;

	return {
		months: Array.from({ length: 12 }, (_, index) => monthStart(start, index)).map((month) => ({
			left: at(month),
			label: MONTHS[monthOf(month)].slice(0, 3)
		})),
		rows: list.slice(0, MAX_ROWS),
		hidden: Math.max(0, list.length - MAX_ROWS),
		longestRest: longestRest(all, start)
	};
}

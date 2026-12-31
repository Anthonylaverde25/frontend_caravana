import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns';
import type { BullAnswerValue, PlanDifference } from '../entities/ServicePlace';

/** The day the start opens on: the planned one, or today when it is still ahead. */
export const openingDay = (plannedDay: string, today: string): string => (plannedDay < today ? plannedDay : today);

/** The bulls the order starts with, after the answers to the ones no longer fit. */
export const startingBulls = (plannedIds: number[], answers: Record<number, BullAnswerValue>): number[] =>
	plannedIds.flatMap((id) => {
		const answer = answers[id];

		if (answer === 'REMOVE') return [];

		return [typeof answer === 'number' ? answer : id];
	});

/** The planned bulls no longer fit and still without an answer, each by its key (`bull:{id}`). */
export const unansweredBulls = (
	differences: PlanDifference[],
	answers: Record<number, BullAnswerValue>
): Record<string, string> =>
	Object.fromEntries(
		differences
			.filter((d) => d.code === 'BULL_NOT_FIT' && d.bull && answers[d.bull.id] === undefined)
			.map((d) => [`bull:${d.bull!.id}`, 'Sacalo de la orden o cambialo por otro toro.'])
	);

/** The end of a plan that starts before its day: the planned one, or as many days earlier. */
export type EndAnswer = 'KEEP' | 'SHIFT';

export interface EarlyStart {
	daysEarlier: number;
	/** The planned end, and how long the service lasts if it stays. */
	plannedEnd: string;
	daysToPlannedEnd: number;
	/** The end that keeps the planned length, and that length. */
	shiftedEnd: string;
	plannedDays: number;
}

/** What an earlier start leaves to decide; null when it starts on its day or later, or the plan has no end. */
export function earlyStart(plannedStart: string, plannedEnd: string | null, startDate: string): EarlyStart | null {
	if (!startDate || !plannedEnd) return null;

	const [from, to, day] = [plannedStart, plannedEnd, startDate].map((date) => parseISO(date.slice(0, 10)));
	const daysEarlier = differenceInCalendarDays(from, day);

	if (!(daysEarlier > 0)) return null;

	const plannedDays = differenceInCalendarDays(to, from);

	return {
		daysEarlier,
		plannedEnd: plannedEnd.slice(0, 10),
		daysToPlannedEnd: differenceInCalendarDays(to, day),
		shiftedEnd: format(addDays(day, plannedDays), 'yyyy-MM-dd'),
		plannedDays
	};
}

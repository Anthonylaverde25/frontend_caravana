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

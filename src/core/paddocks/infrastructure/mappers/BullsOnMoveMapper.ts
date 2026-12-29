/* eslint-disable @typescript-eslint/no-explicit-any */
import type { BullsOnMove, MoveAnswers } from '../../domain/entities/BullsOnMove';

export const BullsOnMoveMapper = {
	fromApi(raw: any): BullsOnMove | null {
		if (!raw) return null;

		return {
			place: raw.place ?? null,
			groups: raw.groups ?? [],
			starts: (raw.starts ?? []).map((s: any) => ({
				batchId: s.batch_id,
				batchName: s.batch_name,
				message: s.message,
				plan: s.plan
					? { orderId: s.plan.order_id, code: s.plan.code, startDate: s.plan.start_date, endDate: s.plan.end_date }
					: null,
				canStart: s.can_start,
				reason: s.reason,
				endDate: s.end_date,
				rest: s.rest
			})),
			moreBulls: (raw.more_bulls ?? []).map((m: any) => ({ orderId: m.order_id, code: m.code, message: m.message })),
			missing: raw.missing ?? {},
			outcome: raw.outcome ?? []
		};
	},

	/** The answers as every move request takes them; nothing for what was not answered. */
	toApi(answers?: MoveAnswers): Record<string, unknown> {
		if (!answers) return {};

		const starts = Object.entries(answers.serviceStarts);
		const more = Object.entries(answers.moreBulls);

		return {
			...(answers.bullIdsGoing ? { bull_ids_going: answers.bullIdsGoing } : {}),
			...(starts.length > 0
				? {
						service_starts: starts.map(([id, a]) => ({
							batch_id: Number(id),
							starts: a.starts,
							...(a.endDate ? { end_date: a.endDate } : {}),
							...(a.acceptNotRested ? { accept_not_rested: true } : {})
						}))
					}
				: {}),
			...(more.length > 0 ? { more_bulls: more.map(([id, coming]) => ({ order_id: Number(id), coming })) } : {}),
			...(answers.joinOrderId ? { join_order_id: answers.joinOrderId } : {}),
			...(answers.sameDayTogether === null ? {} : { same_day_together: answers.sameDayTogether })
		};
	}
};

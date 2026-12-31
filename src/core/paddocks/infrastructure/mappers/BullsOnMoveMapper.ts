/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ArrivingBulls } from '../../domain/entities/ArrivingBulls';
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

	arrivingFromApi(raw: any): ArrivingBulls | null {
		if (!raw) return null;

		return {
			questions: (raw.questions ?? []).map((q: any) => ({
				batchId: q.batch_id,
				batchName: q.batch_name,
				message: q.message,
				detail: q.detail,
				canJoin: q.can_join,
				bulls: q.bulls ?? [],
				services: (q.services ?? []).map((s: any) => ({
					orderId: s.order_id,
					label: s.label,
					females: s.females,
					reason: s.reason ?? null
				}))
			})),
			missing: raw.missing ?? {},
			outcome: raw.outcome ?? []
		};
	},

	/** The answers as every move request takes them; nothing for what was not answered. */
	toApi(answers?: MoveAnswers): Record<string, unknown> {
		if (!answers) return {};

		const starts = Object.entries(answers.serviceStarts);
		const more = Object.entries(answers.moreBulls);
		const arriving = Object.entries(answers.arrivingBulls).filter(([, a]) => a.decision);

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
			...(arriving.length > 0
				? {
						arriving_bulls: arriving.map(([id, a]) => ({
							batch_id: Number(id),
							decision: a.decision,
							...(a.decision === 'JOIN' && a.orderId ? { order_id: a.orderId } : {}),
							...(a.decision === 'JOIN' && a.bullIds ? { bull_ids: a.bullIds } : {})
						}))
					}
				: {}),
			...(answers.sameDayTogether === null ? {} : { same_day_together: answers.sameDayTogether })
		};
	}
};

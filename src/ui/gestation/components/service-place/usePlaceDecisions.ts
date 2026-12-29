import { useMemo, useState } from 'react';
import type { PlaceAction, PlaceDecisionPayload, PlaceGroup } from '@/features/gestation/hooks/useServiceStartReview';

/** The prefix the API keys each group's error with: place_decisions.{group}. */
const PLACE_ERROR_PREFIX = 'place_decisions.';

export interface PlaceDecisionDraft {
	action: PlaceAction;
	destinationBatchId?: number | null;
	destinationBatchName?: string | null;
	destinationPaddockId?: number | null;
	reason?: string;
	/** RESCHEDULE_PLAN: the new day. */
	date?: string | null;
}

const toPayload = (group: string, d: PlaceDecisionDraft): PlaceDecisionPayload => ({
	group,
	action: d.action,
	...(d.action === 'SET_ASIDE' && d.destinationBatchId ? { destination_batch_id: d.destinationBatchId } : {}),
	...(d.action === 'MOVE' && d.destinationPaddockId ? { destination_paddock_id: d.destinationPaddockId } : {}),
	...(d.action === 'RESCHEDULE_PLAN' && d.date ? { date: d.date } : {})
});

/**
 * The user's answer to each question of the place. Nothing comes answered. What is missing is told
 * by the server and shown on each question on the confirm click, never live, until it is answered.
 */
export function usePlaceDecisions() {
	const [drafts, setDrafts] = useState<Record<string, PlaceDecisionDraft>>({});
	const [errors, setErrors] = useState<Record<string, string>>({});

	/** Every answer given, as the review reads them: without the reason, which changes nothing in it. */
	const forReview = useMemo(
		() =>
			Object.entries(drafts)
				.map(([key, draft]) => toPayload(key, draft))
				.sort((a, b) => a.group.localeCompare(b.group)),
		[drafts]
	);

	const update = (key: string, patch: Partial<PlaceDecisionDraft>) => {
		setDrafts((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
		setErrors((prev) => {
			const { [key]: _gone, ...rest } = prev;
			return rest;
		});
	};

	const reset = () => {
		setDrafts((prev) => (Object.keys(prev).length === 0 ? prev : {}));
		setErrors((prev) => (Object.keys(prev).length === 0 ? prev : {}));
	};

	/** The answers of the questions on screen: one that a later answer made pointless is not sent. */
	const payload = (groups: PlaceGroup[]): PlaceDecisionPayload[] =>
		groups
			.filter((g) => g.severity === 'DECIDE' && drafts[g.key])
			.map((g) => {
				const reason = drafts[g.key].reason?.trim();
				return {
					...toPayload(g.key, drafts[g.key]),
					...(drafts[g.key].action === 'ACCEPT' && reason ? { reason } : {})
				};
			});

	/** Keeps the backend's errors of the questions (place_decisions.{key}); returns whether there were any. */
	const takeServerErrors = (fromServer: Record<string, string[] | string> | undefined): boolean => {
		const mine: Record<string, string> = {};
		Object.entries(fromServer ?? {}).forEach(([field, messages]) => {
			if (field.startsWith(PLACE_ERROR_PREFIX)) {
				mine[field.slice(PLACE_ERROR_PREFIX.length)] = Array.isArray(messages) ? messages[0] : messages;
			}
		});
		setErrors(mine);
		return Object.keys(mine).length > 0;
	};

	return { drafts, forReview, update, reset, payload, errors, setErrors, takeServerErrors };
}

export type PlaceDecisions = ReturnType<typeof usePlaceDecisions>;

import { useEffect, useMemo, useState } from 'react';
import type { PlaceAction, PlaceGroup } from '@/features/gestation/hooks/useServiceStartReview';
import { PLACE_ERROR_PREFIX } from './placeLabels';

export interface PlaceDecisionDraft {
	action: PlaceAction;
	destinationBatchId?: number | null;
	destinationBatchName?: string | null;
	destinationPaddockId?: number | null;
	reason?: string;
}

/** The decision the API takes for one group. */
export interface PlaceDecisionPayload {
	group: string;
	action: PlaceAction;
	destination_batch_id?: number;
	destination_paddock_id?: number;
	reason?: string;
}

/**
 * The user's answer to each group of the place review. Each group starts on its default (Apartar,
 * Incluir, Mover). Checked on the start click, never live; what is missing and the backend's
 * objections (keyed by group) are shown on the block until it is answered.
 */
export function usePlaceDecisions(groups: PlaceGroup[]) {
	const [drafts, setDrafts] = useState<Record<string, PlaceDecisionDraft>>({});
	const [errors, setErrors] = useState<Record<string, string>>({});
	const decide = useMemo(() => groups.filter((g) => g.severity === 'DECIDE'), [groups]);

	// A group seen for the first time takes its default; an answer already given is kept.
	useEffect(() => {
		setDrafts((prev) => {
			const next: Record<string, PlaceDecisionDraft> = {};
			decide.forEach((g) => {
				next[g.key] = prev[g.key] ?? { action: g.default ?? g.options[0] };
			});
			return next;
		});
	}, [decide]);

	const update = (key: string, patch: Partial<PlaceDecisionDraft>) => {
		setDrafts((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
		setErrors((prev) => {
			const { [key]: _gone, ...rest } = prev;
			return rest;
		});
	};

	/** What still stops the start, by group, shown on each block until it is answered; empty when it can go ahead. */
	const check = (): Record<string, string> => {
		const found: Record<string, string> = {};
		groups.forEach((g) => {
			if (g.severity === 'BLOCK') found[g.key] = g.message;
		});
		decide.forEach((g) => {
			const draft = drafts[g.key];

			if (!draft) found[g.key] = 'Elegí qué hacer con este grupo.';
			else if (draft.action === 'CHANGE_PLACE')
				found[g.key] = 'Para hacer el servicio en otro lugar, elegilo arriba en «¿Dónde se hace el servicio?».';
			else if (draft.action === 'SET_ASIDE' && !draft.destinationBatchId)
				found[g.key] = 'Elegí el lote al que se apartan.';
			else if (draft.action === 'MOVE' && !draft.destinationPaddockId)
				found[g.key] = 'Elegí el potrero al que va el lote.';
		});
		setErrors(found);
		return found;
	};

	const payload = (): PlaceDecisionPayload[] =>
		decide
			.filter((g) => drafts[g.key] && drafts[g.key].action !== 'CHANGE_PLACE')
			.map((g) => {
				const d = drafts[g.key];
				return {
					group: g.key,
					action: d.action,
					...(d.action === 'SET_ASIDE' && d.destinationBatchId
						? { destination_batch_id: d.destinationBatchId }
						: {}),
					...(d.action === 'MOVE' && d.destinationPaddockId
						? { destination_paddock_id: d.destinationPaddockId }
						: {}),
					...(d.action === 'ACCEPT' && d.reason?.trim() ? { reason: d.reason.trim() } : {})
				};
			});

	/** Keeps the backend's errors of the groups (place_decisions.{key}); returns whether there were any. */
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

	return { drafts, update, check, payload, errors, setErrors, takeServerErrors };
}

export type PlaceDecisions = ReturnType<typeof usePlaceDecisions>;

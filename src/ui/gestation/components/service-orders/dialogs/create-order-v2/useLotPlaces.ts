import { useCallback, useRef } from 'react';
import type { PlaceDecisionPayload } from '@/ui/gestation/components/service-place/usePlaceDecisions';
import type { SelectedBatchState, ServiceMethodType } from './types';

/** The part of a lot's issue payload its place makes. */
export interface LotPlacePayload {
	paddock_id?: number | null;
	unregistered_place?: 1;
	place_decisions?: PlaceDecisionPayload[];
}

/** What each lot's place block exposes to the sheet: checked on click, sent with the order. */
export interface LotPlaceHandle {
	validate: () => string | null;
	payload: () => LotPlacePayload;
	takeServerErrors: (errors: Record<string, string[]>) => void;
	/** «Qué va a pasar» in the place of this batch (M5), for the confirmation. */
	summary: () => string[];
}

/** The place summary of one batch of the sheet, as the confirmation reads it. */
export interface LotPlaceSummary {
	batchId: number;
	batchName: string;
	lines: string[];
}

/** A natural service with every empty female of the batch (not controlled, not AI) is reviewed by place (P12). */
export const lotHasPlace = (type: ServiceMethodType, lot: SelectedBatchState): boolean =>
	type === 'TRADITIONAL' && lot.mode === 'complete';

/**
 * The place blocks of the sheet, one per batch (Potreros H2): each block keeps its own review and
 * registers here what the sheet needs at the click and in the request.
 */
export function useLotPlaces() {
	const handles = useRef(new Map<number, LotPlaceHandle>());

	const register = useCallback((batchId: number, handle: LotPlaceHandle | null) => {
		if (handle) handles.current.set(batchId, handle);
		else handles.current.delete(batchId);
	}, []);

	/** The first lot whose place is still missing something, as «Lote: problema». */
	const validate = (lots: SelectedBatchState[]): string | null => {
		for (const lot of lots) {
			const problem = handles.current.get(lot.batchId)?.validate() ?? null;

			if (problem) return `${lot.batchName}: ${problem}`;
		}
		return null;
	};

	const payloadOf = (batchId: number): LotPlacePayload => handles.current.get(batchId)?.payload() ?? {};

	/** What will happen in each batch's place, for the lots whose place is reviewed (M5). */
	const summaryOf = (lots: SelectedBatchState[]): LotPlaceSummary[] =>
		lots
			.map((lot) => ({ batchId: lot.batchId, batchName: lot.batchName, lines: handles.current.get(lot.batchId)?.summary() ?? [] }))
			.filter((lot) => lot.lines.length > 0);

	/** The server's lots.{i}.place_decisions.{key}, painted on the block of lot i. */
	const takeServerErrors = (lots: SelectedBatchState[], errors: Record<string, string[]>) => {
		lots.forEach((lot, index) => {
			const prefix = `lots.${index}.`;
			const mine = Object.fromEntries(
				Object.entries(errors)
					.filter(([field]) => field.startsWith(prefix))
					.map(([field, messages]) => [field.slice(prefix.length), messages])
			);
			handles.current.get(lot.batchId)?.takeServerErrors(mine);
		});
	};

	return { register, validate, payloadOf, takeServerErrors, summaryOf };
}

export type LotPlaces = ReturnType<typeof useLotPlaces>;

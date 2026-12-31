import { useCallback, useRef, useState } from 'react';
import { joinNames } from '@/core/service-orders/domain/rules/missingAnswers';
import type { SelectedBatchState } from '@/core/service-orders/domain/entities/OrderSheet';
import type { ServicePlacePayload } from '@/core/service-orders/domain/entities/ServicePlace';

/** What each lot's place block exposes to the sheet: checked on click, sent with the order. */
export interface LotPlaceHandle {
	/** The place itself, on the sheet's click. */
	validate: () => string | null;
	/** The questions of the place, on the confirmation's click. */
	validateAnswers: () => string | null;
	payload: () => ServicePlacePayload;
	takeServerErrors: (errors: Record<string, string[]>) => boolean;
	/** Where the service of this batch is done (M5), for the confirmation. */
	summary: () => string[];
}

/** The place summary of one batch of the sheet, as the confirmation reads it. */
export interface LotPlaceSummary {
	batchId: number;
	batchName: string;
	lines: string[];
}

/**
 * The place blocks of the sheet, one per batch (Potreros H2): each block keeps its own review and
 * registers here what the sheet needs at the click and in the request.
 */
export function useLotPlaces() {
	const handles = useRef(new Map<number, LotPlaceHandle>());
	// Where the confirmation shows the questions: each block draws its own there, with its state.
	const [questionsSlot, setQuestionsSlot] = useState<HTMLElement | null>(null);
	// And where it tells what those answers change, inside its own «Qué va a pasar».
	const [outcomeSlot, setOutcomeSlot] = useState<HTMLElement | null>(null);

	const register = useCallback((batchId: number, handle: LotPlaceHandle | null) => {
		if (handle) handles.current.set(batchId, handle);
		else handles.current.delete(batchId);
	}, []);

	/** The first lot whose place is still missing something, as «Lote: problema». */
	const validate = (lots: SelectedBatchState[]): string | null => firstProblem(lots, (handle) => handle.validate());

	/** The lots with a question of their place not answered; every lot marks its own. */
	const validateAnswers = (lots: SelectedBatchState[]): string | null => {
		const open = problemsOf(lots, (handle) => handle.validateAnswers());

		return open.length > 1
			? `Quedan preguntas por resolver en ${joinNames(open.map((problem) => problem.name))}, marcadas en rojo.`
			: textOf(open[0]);
	};

	const firstProblem = (lots: SelectedBatchState[], check: (handle: LotPlaceHandle) => string | null) =>
		textOf(problemsOf(lots, check)[0]);

	const textOf = (problem?: { name: string; message: string }) =>
		problem ? `${problem.name}: ${problem.message}` : null;

	/** Every lot is checked, so each one marks what it is missing. */
	const problemsOf = (lots: SelectedBatchState[], check: (handle: LotPlaceHandle) => string | null) =>
		lots.flatMap((lot) => {
			const handle = handles.current.get(lot.batchId);
			const message = handle ? check(handle) : null;
			return message ? [{ name: lot.batchName, message }] : [];
		});

	const payloadOf = (batchId: number): ServicePlacePayload => handles.current.get(batchId)?.payload() ?? {};

	/** What will happen in each batch's place, for the lots whose place is reviewed (M5). */
	const summaryOf = (lots: SelectedBatchState[]): LotPlaceSummary[] =>
		lots
			.map((lot) => ({
				batchId: lot.batchId,
				batchName: lot.batchName,
				lines: handles.current.get(lot.batchId)?.summary() ?? []
			}))
			.filter((lot) => lot.lines.length > 0);

	/** The server's lots.{i}.place_decisions.{key}, painted on the questions of lot i; whether there were any. */
	const takeServerErrors = (lots: SelectedBatchState[], errors: Record<string, string[]>): boolean => {
		const taken = lots.map((lot, index) => {
			const prefix = `lots.${index}.`;
			const mine = Object.fromEntries(
				Object.entries(errors)
					.filter(([field]) => field.startsWith(prefix))
					.map(([field, messages]) => [field.slice(prefix.length), messages])
			);
			return handles.current.get(lot.batchId)?.takeServerErrors(mine) ?? false;
		});
		return taken.some(Boolean);
	};

	return {
		register,
		validate,
		validateAnswers,
		payloadOf,
		takeServerErrors,
		summaryOf,
		questionsSlot,
		setQuestionsSlot,
		outcomeSlot,
		setOutcomeSlot
	};
}

export type LotPlaces = ReturnType<typeof useLotPlaces>;

import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import type { BirthOrder, BirthResult } from '@/core/birth-orders/domain/entities/BirthOrder';
import type { WeighingIncidentDeclaration } from '@/core/weighing/domain/entities/WeighingIncident';
import type { Par01Metadata, Par01Row } from '@/core/work-templates/domain/entities/Par01Sheet';
import { SheetNotSavedError } from '@/core/work-templates/domain/errors/SheetErrors';
import {
	NO_PROBLEMS,
	par01ProblemsOf,
	type Par01Problems,
	toPar01Payload,
	writtenRows
} from '@/core/work-templates/domain/rules/par01Sheet';
import { scannedSheetRepository } from '@/features/work-templates/scannedSheetRepository';

const STALE_KEYS = ['birth-orders', 'caravans', 'batches', 'births-history', 'paternity', 'milestone-weighings'];

/**
 * Sends a supervised PAR-01 load to the one path that registers calvings, all or nothing. On a
 * refusal the problems come back row by row and are kept for the review to mark the cells.
 */
export function usePar01Submission() {
	const queryClient = useQueryClient();
	const [problems, setProblems] = useState<Par01Problems>(NO_PROBLEMS);

	/** Null when the sheet has problems, which are marked on the review; any other failure is thrown. */
	const sending = async <T>(send: () => Promise<T>, sent: Par01Row[], staleKeys: string[]): Promise<T | null> => {
		try {
			const result = await send();
			setProblems(NO_PROBLEMS);
			staleKeys.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));

			return result;
		} catch (error) {
			if (!(error instanceof SheetNotSavedError) || !error.refusal) throw error;

			setProblems(par01ProblemsOf(error.refusal, sent));

			return null;
		}
	};

	const submit = (
		metadata: Par01Metadata,
		rows: Par01Row[],
		birthOrderId: number | null,
		weighingIncident: WeighingIncidentDeclaration | null
	): Promise<BirthResult | null> => {
		const sent = writtenRows(rows);
		const sheet = toPar01Payload(metadata, sent, birthOrderId, weighingIncident);

		return sending(() => scannedSheetRepository.confirmPar01(sheet), sent, STALE_KEYS);
	};

	/**
	 * "Obtener orden de parición": the sheet carries no order; the order of its service's calving
	 * season is resolved (opened if needed) — checked exactly as confirming it would be — without
	 * registering anything.
	 */
	const obtainOrder = (metadata: Par01Metadata, rows: Par01Row[]): Promise<BirthOrder | null> => {
		const sent = writtenRows(rows);
		const sheet = toPar01Payload(metadata, sent, null, null);

		return sending(() => scannedSheetRepository.obtainPar01Order(sheet), sent, ['birth-orders']);
	};

	return { problems, submit, obtainOrder };
}

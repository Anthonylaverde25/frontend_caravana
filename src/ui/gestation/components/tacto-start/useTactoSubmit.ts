import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useSnackbar } from 'notistack';
import type { DiagnosisFemale } from '@/core/service-orders/domain/entities/Diagnosis';
import { TactoIncompleteError, TactoRejectedError } from '@/core/service-orders/domain/errors/TactoErrors';
import type { DiagnosisEntryState } from '@/core/service-orders/domain/rules/diagnosisEntry';
import { rowsOfRound, summarizeRound, type TactoMode } from '@/core/service-orders/domain/rules/tactoRound';
import { useRegisterTactoRound } from '@/features/gestation/hooks/useRegisterTactoRound';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import {
	correctionsOf,
	type TactoCorrection,
	withCorrectionReason
} from '@/core/service-orders/domain/rules/tactoCorrections';
import type { DiagnosisEntryController } from '../diagnosis-entry/useDiagnosisEntryState';
import { notifyConceptionWarnings } from '../../utils/conceptionWarnings';
import { formatDay } from '../../utils/reproductiveVerdict';

interface TactoSubmitInput {
	order: ServiceOrder | null;
	mode: TactoMode;
	roundDate: string;
	returnTo: string;
	females: DiagnosisFemale[];
	entry: DiagnosisEntryController;
}

/**
 * The main button of "Cargar tacto": "round" records the round, "close" hands the rows to the
 * closing, which sends them with it. Here only the messages, the flagged rows and where to go next.
 * A verdict changed on the same tacto day waits for its reason first.
 */
export function useTactoSubmit({ order, mode, roundDate, returnTo, females, entry }: TactoSubmitInput) {
	const navigate = useNavigate();
	const { enqueueSnackbar } = useSnackbar();
	const register = useRegisterTactoRound();
	const [closingEntries, setClosingEntries] = useState<DiagnosisEntryState | null>(null);
	const [corrections, setCorrections] = useState<TactoCorrection[]>([]);
	const summary = useMemo(() => summarizeRound(females, entry.values, roundDate), [females, entry.values, roundDate]);

	const tellProblem = (error: unknown) => {
		if (error instanceof TactoIncompleteError) {
			if (error.byFemale) entry.flagEach(error.byFemale);

			enqueueSnackbar(error.message, { variant: 'warning' });
			return;
		}

		const byFemale = error instanceof TactoRejectedError ? error.byFemale : {};
		const hasRows = Object.keys(byFemale).length > 0;
		const message = error instanceof TactoRejectedError ? error.message : 'Error al registrar los diagnósticos.';

		entry.flagEach(byFemale);
		enqueueSnackbar(hasRows ? 'Revisá las filas marcadas en rojo.' : message, { variant: 'error' });
	};

	/** The rows to send, the red ones cleared; null, and the problem told, when something is missing. */
	const checkedRows = (): DiagnosisEntryState | null => {
		try {
			const rows = rowsOfRound(mode, females, entry.values, roundDate);

			entry.flagEach({});

			return rows;
		} catch (error) {
			tellProblem(error);

			return null;
		}
	};

	const save = async (entries: DiagnosisEntryState) => {
		if (!order) return;

		try {
			const { registered, warnings } = await register.mutateAsync({
				orderId: order.id,
				roundDate,
				females,
				entries
			});

			enqueueSnackbar(`${registered} vientre(s) registrados en la ronda del ${formatDay(roundDate)}.`, {
				variant: 'success'
			});
			notifyConceptionWarnings(enqueueSnackbar, warnings);
			navigate(returnTo);
		} catch (error) {
			tellProblem(error);
		}
	};

	const proceed = (rows: DiagnosisEntryState) => {
		if (mode === 'close') setClosingEntries(rows);
		else void save(rows);
	};

	const submit = () => {
		const rows = checkedRows();

		if (!rows) return;

		const found = correctionsOf(females, rows, roundDate);

		if (found.length > 0) setCorrections(found);
		else proceed(rows);
	};

	const explainCorrections = (reason: string) => {
		const rows = checkedRows();

		setCorrections([]);

		if (rows) proceed(withCorrectionReason(rows, corrections, reason));
	};

	return {
		submit,
		/** Verdicts of this same tacto being changed: their reason is asked before going on. */
		corrections,
		explainCorrections,
		cancelCorrections: () => setCorrections([]),
		closingEntries,
		cancelClosing: () => setClosingEntries(null),
		onPendingRejected: (ids: number[], message: string) => {
			setClosingEntries(null);
			entry.flag(ids, 'Falta el diagnóstico');
			enqueueSnackbar(message, { variant: 'warning' });
		},
		statedCount: summary.statedIds.length,
		counts: summary.counts,
		missingToClose: summary.missingToClose,
		pendingCount: summary.pendingIds.length,
		isSaving: register.isPending
	};
}

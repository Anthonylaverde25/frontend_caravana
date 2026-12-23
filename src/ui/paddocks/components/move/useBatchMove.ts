import { useCallback, useRef, useState } from 'react';
import { useSnackbar } from 'notistack';
import type { PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';
import type { PaddockMoveSource } from '@/core/paddocks/domain/repositories/IPaddockRepository';
import { paddockPreviews, useMoveBatchToPaddock } from '@/features/paddocks/hooks/useMoveBatchToPaddock';
import { readApiErrors } from '@/ui/items/components/apiErrors';
import { sameDaySplitAsked } from './SameDaySplitQuestion';
import { useLoneBullsFollowUp } from './useLoneBullsFollowUp';
import { useMovePlaceStep } from './useMovePlaceStep';

interface BatchMoveOptions {
	batch: { id: number; name: string };
	/** null = out of every paddock. */
	paddockId: number | null;
	date: string;
	source?: PaddockMoveSource;
	/** False while the window that shows it is closed. */
	enabled?: boolean;
	/** The move is registered (and the service that may follow it, closed). */
	onDone: () => void;
}

/**
 * Moving one batch: the preview, the answers it asks for (bulls, services that meet or split up) and
 * the confirmation. «Cambiar de potrero» and the paddocks map share it, so both ask the same.
 */
export function useBatchMove({ batch, paddockId, date, source = 'MANUAL', enabled = true, onDone }: BatchMoveOptions) {
	const { enqueueSnackbar } = useSnackbar();
	const { mutateAsync, isPending } = useMoveBatchToPaddock();
	const [preview, setPreview] = useState<PaddockMove | null>(null);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [domain, setDomain] = useState<string | null>(null);
	const [checking, setChecking] = useState(false);
	// P22: null until the user changes the default answer for the bulls of a served batch.
	const [bullsGo, setBullsGo] = useState<boolean | null>(null);
	// A juntada in the target paddock: the service a batch without bulls joins.
	const [joinOrderId, setJoinOrderId] = useState<number | null>(null);
	// Two services splitting up: the bulls that go, when not each order its own.
	const [bullIdsGoing, setBullIdsGoing] = useState<number[] | null>(null);
	// A juntada splitting up the day it began: whether they were together at all.
	const [sameDayTogether, setSameDayTogether] = useState<boolean | null>(null);
	const lone = useLoneBullsFollowUp();
	const lastReview = useRef(0);

	const bullsStay = bullsGo === null ? undefined : !bullsGo;
	const effectiveBullsGo = bullsGo ?? (preview?.service ? preview.service.bullsGoByDefault : true);
	const place = useMovePlaceStep({
		target: { kind: 'move', batchId: batch.id, paddockId },
		date,
		bullsStay,
		joinOrderId,
		enabled: enabled && preview !== null && paddockId !== null,
		// Leaving the confirmation also clears the answers: that must not erase why it failed.
		onAnswer: () => preview && setDomain(null)
	});

	const reset = () => {
		lastReview.current += 1;
		setPreview(null);
		setErrors({});
		setDomain(null);
		setChecking(false);
		setBullsGo(null);
		setJoinOrderId(null);
		setBullIdsGoing(null);
		setSameDayTogether(null);
		lone.reset();
	};

	const fail = (error: unknown) => {
		const { fields, domain: message } = readApiErrors(error, 'No se pudo cambiar de potrero.');
		setErrors(fields);
		setDomain(message ?? fields.batch_id ?? null);

		// Only a refused paddock or date sends back to choosing; otherwise what was answered stays.
		if (fields.paddock_id || fields.date) setPreview(null);
	};

	const review = async () => {
		lastReview.current += 1;
		const current = lastReview.current;
		setChecking(true);
		try {
			const answer = await paddockPreviews.move(batch.id, paddockId, date);

			// Another date or paddock was chosen meanwhile: this answer is no longer the one asked for.
			if (current !== lastReview.current) return;

			setPreview(answer);
			setErrors({});
			setDomain(null);
		} catch (error) {
			if (current === lastReview.current) fail(error);
		} finally {
			if (current === lastReview.current) setChecking(false);
		}
	};

	/** What is still unanswered, checked on the confirm click. */
	const missingAnswer = (move: PaddockMove): string | null => {
		if (move.joinChoice && joinOrderId === null) return 'Elegí qué servicio lo lleva al tacto.';

		if (sameDaySplitAsked([move], effectiveBullsGo) && sameDayTogether === null) {
			return 'Contá si llegaron a estar juntos los dos servicios.';
		}

		return lone.missing([move]) ?? place.validate();
	};

	const confirm = async () => {
		if (!preview) return;

		const missing = missingAnswer(preview);

		if (missing) {
			setDomain(missing);
			return;
		}

		try {
			const done = await mutateAsync({
				batchId: batch.id,
				paddockId,
				date,
				source,
				bullsStay,
				placeDecisions: place.payload(),
				join: { joinOrderId, bullIdsGoing: bullIdsGoing ?? undefined, sameDayTogether }
			});
			enqueueSnackbar(done.to ? `${batch.name} está en ${done.to.name}.` : `${batch.name} quedó sin potrero.`, {
				variant: 'success'
			});
			lone.afterMove([preview], onDone);
		} catch (error) {
			// An answer of the place review the backend objected to stays on its block.
			if (!place.decisions.takeServerErrors(readApiErrors(error).fields)) fail(error);
		}
	};

	/** Any new answer clears what was missing: who meets the bulls may have changed. */
	const answering =
		<T>(set: (value: T) => void) =>
		(value: T) => {
			set(value);
			setDomain(null);
		};

	return {
		preview,
		errors,
		domain,
		checking,
		pending: isPending,
		lone: { ...lone, setAnswer: answering(lone.setAnswer) },
		place,
		bullsGo,
		effectiveBullsGo,
		joinOrderId,
		bullIdsGoing,
		sameDayTogether,
		setErrors,
		setBullsGo: answering(setBullsGo),
		setJoinOrderId: answering<number | null>(setJoinOrderId),
		setBullIdsGoing,
		setSameDayTogether: answering<boolean | null>(setSameDayTogether),
		review,
		confirm,
		reset,
		/** Back to choosing the paddock and the date. */
		change: useCallback(() => setPreview(null), [])
	};
}

export type BatchMove = ReturnType<typeof useBatchMove>;

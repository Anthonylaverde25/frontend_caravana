import { useState } from 'react';
import { useSnackbar } from 'notistack';
import type { PostpartumRestFemale } from '@/features/gestation/hooks/usePostpartumRest';
import type { ServicePlaceStep } from '../service-place/useServicePlaceStep';

/** The females that calved too recently, and the user's word for the ones not fit in this service. */
export interface VerificationRest {
	taken: PostpartumRestFemale[];
	restDays: number;
	accepted: boolean;
	setAccepted: (accepted: boolean) => void;
	blocks: boolean;
}

interface ServiceVerificationOptions {
	place: ServicePlaceStep;
	rest?: VerificationRest;
	/** Saves: called from the window, or at once when there is nothing to ask. */
	submit: () => void;
}

const NOT_FIT = 'Hay vientres que no llegan a estar aptos en este servicio: marcá la casilla para incluirlos igual.';

/**
 * The verification window of a start (D16): it opens on the start click only when there is something
 * to confirm or to ask, and nothing is saved until every question is answered.
 */
export function useServiceVerification({ place, rest, submit }: ServiceVerificationOptions) {
	const { enqueueSnackbar } = useSnackbar();
	const [open, setOpen] = useState(false);

	const warn = (message: string) => enqueueSnackbar(message, { variant: 'warning' });

	/** The start click of the screen, once its own fields are right. */
	const start = () => {
		const problem = place.validatePlace();

		if (problem) warn(problem);
		else if (place.questions.length > 0 || (rest?.taken.length ?? 0) > 0) setOpen(true);
		else submit();
	};

	const confirm = () => {
		const problem = place.validate() ?? (rest?.blocks ? NOT_FIT : null);

		if (problem) warn(problem);
		else submit();
	};

	/** The place changed while it was being answered: the questions come back with what the server says. */
	const takeServerErrors = (errors: Record<string, string[]> | undefined): boolean => {
		const mine = place.decisions.takeServerErrors(errors);

		if (mine) {
			void place.review.refetch();
			setOpen(true);
		}

		return mine;
	};

	return { open, back: () => setOpen(false), start, confirm, takeServerErrors, place, rest };
}

export type ServiceVerification = ReturnType<typeof useServiceVerification>;

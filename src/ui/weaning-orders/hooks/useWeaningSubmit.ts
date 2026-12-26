import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useSnackbar } from 'notistack';
import { WeaningRejectedError } from '@/core/weaning-orders/domain/errors/WeaningErrors';
import { problemsByTag } from '@/core/weaning-orders/domain/rules/refusedCalves';
import { useRegisterWeaning, useSaveWeaningOrder } from '@/features/weaning-orders/hooks/useWeaningSubmission';
import { weaningOrderErrorMessage } from '@/features/weaning-orders/types';
import type { WeaningOrderFormState } from './useWeaningOrderForm';

const refusedText = (count: number): string =>
	count === 1
		? '1 cría tiene un problema: quedó marcada en rojo en la grilla, con el motivo. Volvé para corregirla.'
		: `${count} crías tienen un problema: quedaron marcadas en rojo en la grilla, con el motivo. Volvé para corregirlas.`;

/**
 * What the two confirmations send, the window and the `…/confirm` screens: a new order or a draft,
 * saved or issued; or a weaning that already happened, in its own order or in the open one its
 * calves come from. What is missing is told on click. A refusal that names calves is kept calf by
 * calf (`rowProblems`), for the grid to mark each one: the window only says how many.
 *
 * `afterMove` runs once the calves moved (the paddock of an empty destination batch, P7).
 */
export function useWeaningSubmit(
	form: WeaningOrderFormState,
	draftId: number | null,
	afterMove?: () => Promise<unknown>
) {
	const navigate = useNavigate();
	const { enqueueSnackbar } = useSnackbar();
	const save = useSaveWeaningOrder();
	const register = useRegisterWeaning();

	const failure = save.error ?? register.error;
	const rowProblems = useMemo(
		() => (failure instanceof WeaningRejectedError ? problemsByTag(failure.calves) : {}),
		[failure]
	);
	const refused = Object.keys(rowProblems).length;
	const reason = failure ? weaningOrderErrorMessage(failure, 'No se pudo guardar el destete') : null;

	const open = (orderId: number) => navigate(`/weaning-orders?orderId=${orderId}`);

	const ready = () => {
		if (form.problems.length === 0) return true;

		enqueueSnackbar(form.problems[0], { variant: 'warning' });

		return false;
	};

	const saveOrder = (issue: boolean) => {
		if (!ready()) return;

		save.mutate({ declaration: form.declaration, draftId, issue }, { onSuccess: open });
	};

	const registerWeaning = () => {
		if (!ready()) return;

		register.mutate(form.declaration, {
			onSuccess: async ({ orderId, executed }) => {
				await afterMove?.();

				if (executed && form.returnTo) navigate(form.returnTo);
				else open(orderId);
			}
		});
	};

	return {
		saveOrder,
		registerWeaning,
		failure,
		errorText: refused > 0 ? refusedText(refused) : reason,
		rowProblems,
		isPending: save.isPending || register.isPending,
		reset: () => {
			save.reset();
			register.reset();
		}
	};
}

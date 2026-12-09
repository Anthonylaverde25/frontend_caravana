import { useNavigate } from 'react-router';
import { useSnackbar } from 'notistack';
import { useMemo } from 'react';
import { weaningOrderErrorMessage, weaningRowProblemsByTag } from '@/features/weaning-orders/types';
import {
  useCreateWeaningOrder,
  useExecuteWeaningOrder,
  useIssueWeaningOrder,
  useRegisterWeaning,
  useUpdateWeaningOrderDraft
} from '@/features/weaning-orders/hooks/useWeaningOrderMutations';
import type { WeaningOrderFormState } from '../../hooks/useWeaningOrderForm';

/**
 * What the confirmation modal sends: a new order or a draft, saved or issued; a weaning that already
 * happened, born executed; or the calves of an open order ("Registrar destetadas"), which executes
 * that order. Problems are told on click, the server's answer is kept to be shown in the modal. A
 * refusal that names calves is kept calf by calf (`rowProblems`), for the grid to mark each one: the
 * modal then only says how many and where to look.
 */
/** `afterMove` runs once the calves moved (the paddock of an empty destination batch, P7). */
export function useWeaningConfirmSubmit(form: WeaningOrderFormState, draftId: number | null, afterMove?: () => Promise<unknown>) {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const create = useCreateWeaningOrder();
  const update = useUpdateWeaningOrderDraft();
  const issue = useIssueWeaningOrder();
  const register = useRegisterWeaning();
  const execute = useExecuteWeaningOrder();
  const mutations = [create, update, issue, register, execute];

  const failed = create.error ?? update.error ?? issue.error ?? register.error ?? execute.error;
  const rowProblems = useMemo(() => weaningRowProblemsByTag(failed), [failed]);
  const refusedCalves = Object.keys(rowProblems).length;
  const errorText = !failed
    ? null
    : refusedCalves > 0
      ? `${refusedCalves === 1 ? '1 cría tiene' : `${refusedCalves} crías tienen`} un problema: ${refusedCalves === 1 ? 'quedó marcada' : 'quedaron marcadas'} en rojo en la grilla, con el motivo. Volvé para corregir${refusedCalves === 1 ? 'la' : 'las'}.`
      : weaningOrderErrorMessage(failed, 'No se pudo guardar el destete');

  const done = (orderId: number) => navigate(`/weaning-orders?orderId=${orderId}`);

  const ready = () => {
    if (form.problems.length === 0) return true;

    enqueueSnackbar(form.problems[0], { variant: 'warning' });

    return false;
  };

  const saveOrder = (andIssue: boolean) => {
    if (!ready()) return;

    if (draftId) {
      update.mutate(
        { id: draftId, payload: form.toOrderPayload(false) },
        { onSuccess: (order) => (andIssue ? issue.mutate(order.id, { onSuccess: () => done(order.id) }) : done(order.id)) }
      );
      return;
    }

    create.mutate(form.toOrderPayload(andIssue), { onSuccess: (order) => done(order.id) });
  };

  const registerWeaning = () => {
    if (!ready()) return;

    const source = form.sourceOrder;

    if (source) {
      execute.mutate(
        { id: source.id, body: form.toExecuteBody() },
        { onSuccess: async () => { await afterMove?.(); return form.returnTo ? navigate(form.returnTo) : done(source.id); } }
      );
      return;
    }

    register.mutate(form.toRegisterPayload(), { onSuccess: async ({ order }) => { await afterMove?.(); done(order.id); } });
  };

  return {
    saveOrder,
    registerWeaning,
    errorText,
    rowProblems,
    isPending: mutations.some((m) => m.isPending),
    reset: () => mutations.forEach((m) => m.reset())
  };
}

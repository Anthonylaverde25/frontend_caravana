import { toast } from 'sonner';
import { roundBlocker, toRegisterPayload } from '@/core/birth-orders/domain/rules/birthRound';
import { useRegisterBirths } from '@/features/birth-orders/hooks/useBirthOrderMutations';
import type { BirthRollFemale, RegisterBirthsHeader } from '@/core/birth-orders/domain/entities/BirthRoll';
import { useBirthCellErrors } from '../grid/useBirthCellErrors';
import type { BirthRollState } from '../grid/useBirthRollState';

interface UseRegisterBirthsSubmitArgs {
  females: BirthRollFemale[];
  roll: BirthRollState;
  header: RegisterBirthsHeader;
  onDone: (orderId: number) => void;
}

/**
 * "Registrar N parto(s)", validated on click: at least one result, and every row with a result
 * complete. The server's row errors come back on the cells, and leave each one as it is corrected:
 * the grid takes `state`, not the bare roll.
 */
export function useRegisterBirthsSubmit({ females, roll, header, onDone }: UseRegisterBirthsSubmitArgs) {
  const register = useRegisterBirths();
  const { errors, state } = useBirthCellErrors(register.error, females, roll);

  const submit = () => {
    const blocker = roundBlocker(roll.resolved.length, roll.problems, 'no se registran');

    if (blocker) {
      toast.warning(blocker);
      return;
    }

    register.mutate(toRegisterPayload(header, roll.payload(), roll.incident), { onSuccess: (result) => onDone(result.order.id) });
  };

  return { submit, errors, state, isSaving: register.isPending, statedCount: roll.resolved.length };
}

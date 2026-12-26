import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { CaravanEventRejectedError } from '@/core/caravans/domain/errors/CaravanErrors';
import { caravanRepository } from '../caravanRepository';
import type { PhysiologicalStateDTO } from '@/core/caravans/domain/entities/Caravan';
import { formatDate } from 'src/ui/herd/utils/herdFormat';

export interface RegisterAbortionPayload {
	caravanId: number;
	aborted_on: string;
	notes?: string | null;
	becomes_cow?: boolean;
	/** Months of pregnancy, sent only when her due date does not tell them. */
	gestation_months?: number | null;
}

/**
 * How she is left, said once it is recorded: the state follows the loss, nobody confirms it.
 */
function stateSentence(state: PhysiologicalStateDTO | null): string {
	if (state?.code === 'calf_lost_lactating') {
		return ` Queda «${state.label}» hasta el ${formatDate(state.milk_until)}: posible nodriza.`;
	}

	return state ? ` Queda «${state.label}».` : '';
}

/**
 * Registers an abortion for a pregnant female, optionally promoting a vaquillona to cow.
 */
export function useRegisterAbortion() {
	const queryClient = useQueryClient();

	return useMutation<PhysiologicalStateDTO | null, CaravanEventRejectedError, RegisterAbortionPayload>({
		mutationFn: (payload: RegisterAbortionPayload) =>
			caravanRepository.registerAbortion(payload.caravanId, {
				aborted_on: payload.aborted_on,
				notes: payload.notes,
				becomes_cow: payload.becomes_cow,
				gestation_months: payload.gestation_months ?? null
			}),
		onSuccess: (state, payload) => {
			[
				'caravans',
				'caravans-summary',
				'caravan-detail',
				'caravan-category-changes',
				'caravan-reproductive-history',
				'batches',
				'batch',
				'batch-overview',
				'gestation-list',
				'birth-orders'
			].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));

			const recorded = payload.becomes_cow
				? 'Aborto registrado. La vaquillona pasó a Vaca de Rodeo General.'
				: 'Aborto registrado.';

			toast.success(recorded + stateSentence(state));
		}
	});
}

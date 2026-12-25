import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
	RegisterTactoRoundUseCase,
	type TactoRoundInput
} from '@/core/service-orders/application/use-cases/RegisterTactoRoundUseCase';
import { tactoRepository } from '../tactoRepository';
import { invalidateServiceOrderQueries } from './useServiceOrders';

const registerTactoRound = new RegisterTactoRoundUseCase(tactoRepository);

/** "Registrar diagnósticos" of a tacto round. */
export function useRegisterTactoRound() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: TactoRoundInput) => registerTactoRound.execute(input),
		// Also on a refusal: the first of its two requests may have been saved.
		onSettled: () => invalidateServiceOrderQueries(queryClient)
	});
}

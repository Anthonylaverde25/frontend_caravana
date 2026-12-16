import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import { BringBatchesToPaddockUseCase, MoveBatchToPaddockUseCase, RotatePaddockUseCase } from '@/core/paddocks/application/use-cases/PaddockUseCases';
import { MoveJoinAnswers, MovePlaceDecision, PaddockMoveSource } from '@/core/paddocks/domain/repositories/IPaddockRepository';
import { paddockKeys } from './paddockKeys';
import { paddockRepository } from './paddockRepository';

/** After a move the batch list (its current paddock) and the occupancy are stale. */
function useInvalidateAfterMove() {
	const queryClient = useQueryClient();
	const { activeCompanyId } = useCompany();

	return () =>
		Promise.all([
			queryClient.invalidateQueries({ queryKey: paddockKeys.all(activeCompanyId) }),
			queryClient.invalidateQueries({ queryKey: ['batches', activeCompanyId] }),
			queryClient.invalidateQueries({ queryKey: ['batch'] }),
			// Who lives with whom changed.
			queryClient.invalidateQueries({ queryKey: ['males-at-risk'] }),
			// A served batch can take its service order with it (P22).
			queryClient.invalidateQueries({ queryKey: ['service-orders'] })
		]);
}

export const useMoveBatchToPaddock = () => {
	const invalidate = useInvalidateAfterMove();
	const useCase = new MoveBatchToPaddockUseCase(paddockRepository);

	return useMutation({
		mutationFn: (v: {
			batchId: number;
			paddockId: number | null;
			date: string;
			source?: PaddockMoveSource;
			bullsStay?: boolean;
			placeDecisions?: MovePlaceDecision[];
			join?: MoveJoinAnswers;
		}) => useCase.execute(v.batchId, v.paddockId, v.date, v.source, v.bullsStay, v.placeDecisions, v.join),
		onSuccess: invalidate
	});
};

export const useRotatePaddock = () => {
	const invalidate = useInvalidateAfterMove();
	const useCase = new RotatePaddockUseCase(paddockRepository);

	return useMutation({
		mutationFn: (v: {
			fromPaddockId: number;
			toPaddockId: number;
			batchIds: number[];
			date: string;
			bullsStay?: boolean;
			placeDecisions?: MovePlaceDecision[];
			join?: MoveJoinAnswers;
		}) => useCase.execute(v.fromPaddockId, v.toPaddockId, v.batchIds, v.date, v.bullsStay, v.placeDecisions, v.join),
		onSuccess: invalidate
	});
};

export const useBringBatchesToPaddock = () => {
	const invalidate = useInvalidateAfterMove();
	const useCase = new BringBatchesToPaddockUseCase(paddockRepository);

	return useMutation({
		mutationFn: (v: {
			paddockId: number;
			batchIds: number[];
			date: string;
			placeDecisions: MovePlaceDecision[];
			bullsStay?: boolean;
			join?: MoveJoinAnswers;
		}) => useCase.execute(v.paddockId, v.batchIds, v.date, v.placeDecisions, v.bullsStay, v.join),
		onSuccess: invalidate
	});
};

/** Previews write nothing: plain calls, not cached. */
export const paddockPreviews = {
	move: (batchId: number, paddockId: number | null, date: string) => new MoveBatchToPaddockUseCase(paddockRepository).preview(batchId, paddockId, date),
	rotation: (fromPaddockId: number, toPaddockId: number, batchIds: number[], date: string) =>
		new RotatePaddockUseCase(paddockRepository).preview(fromPaddockId, toPaddockId, batchIds, date),
	bring: (paddockId: number, batchIds: number[], date: string) => new BringBatchesToPaddockUseCase(paddockRepository).preview(paddockId, batchIds, date),
	forecast: (caravanIds: number[], destinationBatchIds: number[]) => paddockRepository.movementForecast(caravanIds, destinationBatchIds)
};

/** A destination batch that could not enter the paddock chosen for it, and why. */
export interface RefilledBatchProblem {
	batchId: number;
	paddockId: number;
	message: string;
}

/**
 * After a confirmed transfer, weaning or reception: the empty destination batches enter the
 * paddock the operator chose, on the day of the movement. A refusal is reported, never undoes it.
 */
export const usePlaceRefilledBatches = () => {
	const invalidate = useInvalidateAfterMove();
	const useCase = new MoveBatchToPaddockUseCase(paddockRepository);

	return async (choices: [number, number][], date: string): Promise<RefilledBatchProblem[]> => {
		const problems: RefilledBatchProblem[] = [];
		for (const [batchId, paddockId] of choices) {
			try {
				await useCase.execute(batchId, paddockId, date, 'BATCH_REFILLED');
			} catch (error) {
				const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
				problems.push({
					batchId,
					paddockId,
					message: message ?? 'No se pudo registrar el potrero del lote destino.'
				});
			}
		}
		if (choices.length > 0) await invalidate();
		return problems;
	};
};

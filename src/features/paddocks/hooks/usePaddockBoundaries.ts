import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import {
	AdoptMeasuredAreaUseCase,
	DrawPaddockBoundaryUseCase,
	RemovePaddockBoundaryUseCase
} from '@/core/paddocks/application/use-cases/PaddockBoundaryUseCases';
import { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import { GeoRing } from '@/core/paddocks/domain/entities/PaddockBoundary';
import { paddockKeys } from './paddockKeys';
import { paddockBoundaryRepository } from './paddockBoundaryRepository';
import { paddockRepository } from './paddockRepository';

/** The company's drawn outlines, archived paddocks included (MP9). Read with the herd. */
export const usePaddockBoundaries = () => {
	const { activeCompanyId } = useCompany();
	const canView = useCan()(Permission.HERD_BATCHES_VIEW);

	return useQuery({
		queryKey: paddockKeys.boundaries(activeCompanyId),
		queryFn: () => paddockBoundaryRepository.list(),
		enabled: !!activeCompanyId && canView
	});
};

/** An outline change also changes the measured hectares of the list and the occupancy. */
function usePaddockOutlineMutation<V, R>(run: (v: V) => Promise<R>) {
	const queryClient = useQueryClient();
	const { activeCompanyId } = useCompany();

	return useMutation({
		mutationFn: run,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: paddockKeys.all(activeCompanyId) })
	});
}

export const useDrawPaddockBoundary = () =>
	usePaddockOutlineMutation((v: { paddockId: number; ring: GeoRing }) =>
		new DrawPaddockBoundaryUseCase(paddockBoundaryRepository).execute(v.paddockId, v.ring)
	);

export const useRemovePaddockBoundary = () =>
	usePaddockOutlineMutation((paddockId: number) =>
		new RemovePaddockBoundaryUseCase(paddockBoundaryRepository).execute(paddockId)
	);

/** «Usar las medidas»: the measured hectares become the paddock's declared surface (DI5). */
export const useAdoptMeasuredArea = () =>
	usePaddockOutlineMutation((paddock: Paddock) => new AdoptMeasuredAreaUseCase(paddockRepository).execute(paddock));

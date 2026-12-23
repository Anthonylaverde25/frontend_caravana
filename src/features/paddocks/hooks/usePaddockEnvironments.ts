import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import type { PaddockEnvironmentDraft } from '@/core/paddocks/domain/entities/PaddockEnvironment';
import { ApiPaddockEnvironmentRepository } from '@/core/paddocks/infrastructure/repositories/ApiPaddockEnvironmentRepository';
import { paddockKeys } from './paddockKeys';

const repository = new ApiPaddockEnvironmentRepository();

/** Declares the kinds of land of a paddock; they are read with the occupancy. */
export const useSavePaddockEnvironments = (paddockId: number) => {
	const queryClient = useQueryClient();
	const { activeCompanyId } = useCompany();

	return useMutation({
		mutationFn: (environments: PaddockEnvironmentDraft[]) => repository.save(paddockId, environments),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: paddockKeys.all(activeCompanyId) })
	});
};

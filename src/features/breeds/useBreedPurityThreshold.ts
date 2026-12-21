import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import type { BreedPurityThreshold } from '@/core/breeds/domain/entities/Breed';

export const BREED_PURITY_THRESHOLD_KEY = 'breed-purity-threshold';
const URL = '/settings/breed-purity-threshold';

/** From what share of one breed the company takes a calf as that breed instead of Cruza. */
export function useBreedPurityThreshold() {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: [BREED_PURITY_THRESHOLD_KEY, activeCompanyId],
		queryFn: async (): Promise<BreedPurityThreshold> => (await axiosInstance.get<BreedPurityThreshold>(URL)).data,
		enabled: Boolean(activeCompanyId)
	});
}

export function useSaveBreedPurityThreshold() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (share: number): Promise<BreedPurityThreshold> =>
			(await axiosInstance.put<BreedPurityThreshold>(URL, { share })).data,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [BREED_PURITY_THRESHOLD_KEY] });
			queryClient.invalidateQueries({ queryKey: ['calf-breed-proposals'] });
			toast.success('Umbral de pureza guardado');
		}
	});
}

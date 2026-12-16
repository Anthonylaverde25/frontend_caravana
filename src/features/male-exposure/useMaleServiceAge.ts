import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import { MALES_AT_RISK_KEY } from './useMalesAtRisk';
import type { MaleServiceAgeSettings } from './types';

const MALE_SERVICE_AGE_KEY = 'male-service-age-settings';
const URL = '/settings/male-service-age';

/** From what age the company takes a male that is not castrated as able to serve. */
export function useMaleServiceAge() {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: [MALE_SERVICE_AGE_KEY, activeCompanyId],
		queryFn: async (): Promise<MaleServiceAgeSettings> =>
			(await axiosInstance.get<MaleServiceAgeSettings>(URL)).data,
		enabled: Boolean(activeCompanyId)
	});
}

export function useSaveMaleServiceAge() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (settings: MaleServiceAgeSettings): Promise<MaleServiceAgeSettings> =>
			(await axiosInstance.put<MaleServiceAgeSettings>(URL, settings)).data,
		onSuccess: () => {
			[MALE_SERVICE_AGE_KEY, MALES_AT_RISK_KEY].forEach((key) =>
				queryClient.invalidateQueries({ queryKey: [key] })
			);
			toast.success('Edad de servicio guardada');
		}
	});
}

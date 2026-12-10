import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';

const SERVICE_REMINDER_KEY = 'service-reminder-settings';

interface ServiceReminderSettings {
	/** Days between WhatsApp reminders about where a natural service is; 0 = off. */
	days: number;
}

/** Every how many days the responsible person of a natural service is asked where it is (P27). */
export function useServiceReminderSettings() {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: [SERVICE_REMINDER_KEY, activeCompanyId],
		queryFn: async (): Promise<ServiceReminderSettings> =>
			(await axiosInstance.get<ServiceReminderSettings>('/settings/service-reminder')).data,
		enabled: Boolean(activeCompanyId)
	});
}

export function useSaveServiceReminderSettings() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (days: number): Promise<ServiceReminderSettings> =>
			(await axiosInstance.put<ServiceReminderSettings>('/settings/service-reminder', { days })).data,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [SERVICE_REMINDER_KEY] });
			toast.success('Recordatorio de servicio guardado');
		}
	});
}

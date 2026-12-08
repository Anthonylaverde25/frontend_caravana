import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import type { CompanyTask, TaskWhatsAppSharePayload } from '../types';

export const TASK_WHATSAPP_SHARE_KEY = 'task-whatsapp-share';
const TASKS_KEY = 'company-tasks';

/**
 * Fetches the prefilled WhatsApp recipient and message for a pending company task.
 * Only runs when the share dialog is open and an employee has been selected.
 */
export function useTaskWhatsAppShare(taskId: number | null, employeeId: number | null, enabled: boolean) {
	return useQuery({
		queryKey: [TASK_WHATSAPP_SHARE_KEY, taskId, employeeId],
		queryFn: async (): Promise<TaskWhatsAppSharePayload> =>
			(
				await axiosInstance.get<TaskWhatsAppSharePayload>(`/tasks/${taskId}/whatsapp-share`, {
					params: employeeId != null ? { employee_id: employeeId } : undefined
				})
			).data,
		enabled: Boolean(enabled && taskId != null && employeeId != null),
		retry: false
	});
}

/** Records that a pending task was communicated via WhatsApp to a staff member. */
export function useRecordTaskWhatsAppNotification() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ taskId, employeeId }: { taskId: number; employeeId: number }): Promise<CompanyTask> =>
			(await axiosInstance.post<{ data: CompanyTask }>(`/tasks/${taskId}/whatsapp-notified`, {
				employee_id: employeeId
			})).data.data,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: [TASKS_KEY] })
	});
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import { useEmployeeOptions } from '@/features/employees/hooks/useEmployeeOptions';
import type { CompanyTask, TaskFilters, TaskPayload, TaskStatus } from '../types';

export { useEmployeeOptions };

const TASKS_KEY = 'company-tasks';

/** Tasks of the active company, pending and most urgent first (the API caps a page at 100). */
export function useTasks(filters: TaskFilters) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: [TASKS_KEY, activeCompanyId, filters],
		queryFn: async (): Promise<CompanyTask[]> =>
			(await axiosInstance.get<{ data: CompanyTask[] }>('/tasks', { params: { ...filters, per_page: 100 } })).data
				.data,
		enabled: Boolean(activeCompanyId)
	});
}

/** Creates a task, or edits it when an id is given. */
export function useSaveTask() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ id, payload }: { id?: number; payload: TaskPayload }): Promise<CompanyTask> =>
			id
				? (await axiosInstance.patch<{ data: CompanyTask }>(`/tasks/${id}`, payload)).data.data
				: (await axiosInstance.post<{ data: CompanyTask }>('/tasks', payload)).data.data,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: [TASKS_KEY] })
	});
}

/** Marks a task as completed or reopens it as pending (1-click toggle). */
export function useToggleTaskStatus() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ id, status }: { id: number; status: TaskStatus }): Promise<CompanyTask> =>
			(await axiosInstance.patch<{ data: CompanyTask }>(`/tasks/${id}`, { status })).data.data,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: [TASKS_KEY] })
	});
}

/** Permanently deletes a task of the active company. */
export function useDeleteTask() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (id: number): Promise<void> => {
			await axiosInstance.delete(`/tasks/${id}`);
		},
		onSuccess: () => queryClient.invalidateQueries({ queryKey: [TASKS_KEY] })
	});
}

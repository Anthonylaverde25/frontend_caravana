import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import type { CompanyTask, EmployeeOption, TaskFilters, TaskPayload } from '../types';

const TASKS_KEY = 'company-tasks';

/** Tasks of the active company, most urgent first (the API caps a page at 100). */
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

/** The staff to schedule a task for: open to every member, names only. */
export function useEmployeeOptions() {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: [TASKS_KEY, activeCompanyId, 'employee-options'],
		queryFn: async (): Promise<EmployeeOption[]> =>
			(await axiosInstance.get<{ data: EmployeeOption[] }>('/employees/options')).data.data,
		enabled: Boolean(activeCompanyId),
		staleTime: 1000 * 60 * 5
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

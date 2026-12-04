import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';

export interface EmployeeOption {
	id: number;
	name: string;
}

export const EMPLOYEE_OPTIONS_KEY = 'company-employee-options';

/**
 * Staff selector options for the active company: open to every member, names only, no contact data.
 * Used by Tasks, Orders, and WhatsApp delegation dialogs.
 */
export function useEmployeeOptions(enabled = true) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: [EMPLOYEE_OPTIONS_KEY, activeCompanyId],
		queryFn: async (): Promise<EmployeeOption[]> =>
			(await axiosInstance.get<{ data: EmployeeOption[] }>('/employees/options')).data.data,
		enabled: enabled && Boolean(activeCompanyId),
		staleTime: 1000 * 60 * 5
	});
}

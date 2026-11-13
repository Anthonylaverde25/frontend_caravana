import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import { COMPANY_MEMBERS_KEY } from '@/features/members/hooks/useCompanyMembers';
import type { CompanyEmployee } from '../types';

/**
 * The active company's employees. Keyed under the members' key, so creating or removing a member
 * refreshes the staff list too.
 */
export function useCompanyEmployees(enabled = true) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: [COMPANY_MEMBERS_KEY, activeCompanyId, 'employees'],
		queryFn: async (): Promise<CompanyEmployee[]> =>
			(await axiosInstance.get<{ data: CompanyEmployee[] }>('/company/employees')).data.data,
		enabled: enabled && Boolean(activeCompanyId)
	});
}

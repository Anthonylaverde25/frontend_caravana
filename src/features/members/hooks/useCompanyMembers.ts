import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import type { AccessCatalog, CompanyMember, CompanyMembers, InviteResult, RoleCode } from '../types';

export const COMPANY_MEMBERS_KEY = 'company-members';

/** Members of the active company and its pending invitations. */
export function useCompanyMembers(enabled = true) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: [COMPANY_MEMBERS_KEY, activeCompanyId],
		queryFn: async (): Promise<CompanyMembers> =>
			(await axiosInstance.get<CompanyMembers>('/company/members')).data,
		enabled: enabled && Boolean(activeCompanyId)
	});
}

/** Modules, roles and what the viewer may assign or grant. */
export function useAccessCatalog(enabled = true) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: [COMPANY_MEMBERS_KEY, activeCompanyId, 'catalog'],
		queryFn: async (): Promise<AccessCatalog> =>
			(await axiosInstance.get<AccessCatalog>('/company/access-catalog')).data,
		enabled: enabled && Boolean(activeCompanyId),
		staleTime: 1000 * 60 * 5
	});
}

const useMembersMutation = <TVariables, TResult>(fn: (variables: TVariables) => Promise<TResult>) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: fn,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: [COMPANY_MEMBERS_KEY] })
	});
};

/** The account and the person behind it: creating it also registers them on the company's staff. */
export interface CreateMemberPayload {
	first_name: string;
	last_name: string;
	phone: string;
	email: string;
	password: string;
	role: RoleCode;
}

/** An account with an initial password its holder replaces on first sign-in. */
export const useCreateMember = () =>
	useMembersMutation(
		async (payload: CreateMemberPayload): Promise<CompanyMember> =>
			(await axiosInstance.post<CompanyMember>('/company/members', payload)).data
	);

export const useInviteMember = () =>
	useMembersMutation(
		async (payload: { email: string; role: RoleCode }): Promise<InviteResult> =>
			(await axiosInstance.post<InviteResult>('/company/invitations', payload)).data
	);

export const useRevokeInvitation = () =>
	useMembersMutation(async (invitationId: number) => {
		await axiosInstance.delete(`/company/invitations/${invitationId}`);
	});

export const useChangeMemberRole = () =>
	useMembersMutation(
		async ({ memberId, role }: { memberId: number; role: RoleCode }): Promise<CompanyMember> =>
			(await axiosInstance.patch<CompanyMember>(`/company/members/${memberId}/role`, { role })).data
	);

export const useRemoveMember = () =>
	useMembersMutation(async (memberId: number) => {
		await axiosInstance.delete(`/company/members/${memberId}`);
	});

export interface GrantPayload {
	memberId: number;
	permission: string;
	reason: string | null;
	/** YYYY-MM-DD, or null for a permanent grant. */
	expires_at: string | null;
}

export const useGrantPermission = () =>
	useMembersMutation(
		async ({ memberId, ...payload }: GrantPayload): Promise<CompanyMember> =>
			(await axiosInstance.post<CompanyMember>(`/company/members/${memberId}/permissions`, payload)).data
	);

export const useRevokePermission = () =>
	useMembersMutation(
		async ({ memberId, grantId }: { memberId: number; grantId: number }): Promise<CompanyMember> =>
			(await axiosInstance.delete<CompanyMember>(`/company/members/${memberId}/permissions/${grantId}`)).data
	);

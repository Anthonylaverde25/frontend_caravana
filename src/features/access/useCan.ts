import { useCallback, useMemo } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import { PermissionRequirement, satisfies } from '@/core/access/permissions';

export type CanFn = (required?: PermissionRequirement | string | readonly string[] | null) => boolean;

/** The member's effective permission codes in the active company (empty before it resolves). */
export function useGrantedPermissions(): readonly string[] {
	const { activeCompanyId, companies } = useCompany();

	return useMemo(
		() => companies.find((company) => company.id === activeCompanyId)?.permissions ?? [],
		[activeCompanyId, companies]
	);
}

/**
 * `can(Permission.SALES_WRITE)` or `can([A, B])` (any of them). Changing the active company
 * changes the answer, since every company has its own role.
 */
export function useCan(): CanFn {
	const granted = useGrantedPermissions();

	return useCallback((required) => satisfies(granted, required), [granted]);
}

export default useCan;

import type { AccessCatalog, RoleCode } from '@/features/members/types';

/** "2026-11-30 23:59:59" → "30/11/2026". */
export const formatDay = (value: string | null | undefined): string => {
	const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})/);

	return match ? `${match[3]}/${match[2]}/${match[1]}` : '—';
};

/** The roles the viewer may assign, with their names, highest first. */
export const assignableRoles = (catalog: AccessCatalog | undefined): { code: RoleCode; name: string }[] =>
	(catalog?.roles ?? [])
		.filter((role) => catalog?.assignable_roles.includes(role.code))
		.sort((a, b) => b.rank - a.rank)
		.map(({ code, name }) => ({ code, name }));

/** "Ventas · Ver" for a permission code, from the catalog. */
export const permissionLabel = (catalog: AccessCatalog | undefined, code: string): string => {
	for (const module of catalog?.modules ?? []) {
		for (const submodule of module.submodules) {
			const permission = submodule.permissions.find((p) => p.code === code);

			if (permission) return `${submodule.name} · ${permission.name}`;
		}
	}

	return code;
};

/** Tomorrow, the earliest valid expiry (YYYY-MM-DD). */
export const tomorrow = (): string => {
	const date = new Date();
	date.setDate(date.getDate() + 1);

	return date.toISOString().slice(0, 10);
};

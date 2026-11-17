/**
 * Permission codes the SPA checks, mirroring the API catalog (`<module>.<submodule>.<action>`).
 * The API is the authority: these only decide what the screen shows. The member's effective codes
 * of the active company arrive with the login and `/me` (role ∪ single grants, with every action
 * already implying `view` of its submodule).
 */
export const Permission = {
	PURCHASES_VIEW: 'commercial.purchases.view',
	PURCHASES_WRITE: 'commercial.purchases.write',
	PURCHASES_VOID: 'commercial.purchases.void',

	SALES_VIEW: 'commercial.sales.view',
	SALES_WRITE: 'commercial.sales.write',
	SALES_VOID: 'commercial.sales.void',

	SUPPLIERS_VIEW: 'commercial.suppliers.view',
	SUPPLIERS_WRITE: 'commercial.suppliers.write',

	CUSTOMERS_VIEW: 'commercial.customers.view',
	CUSTOMERS_WRITE: 'commercial.customers.write',

	HERD_ANIMALS_VIEW: 'herd.animals.view',
	HERD_ANIMALS_WRITE: 'herd.animals.write',
	HERD_ANIMALS_VOID: 'herd.animals.void',
	HERD_BATCHES_VIEW: 'herd.batches.view',
	HERD_BATCHES_WRITE: 'herd.batches.write',
	HERD_WEIGHINGS_VIEW: 'herd.weighings.view',
	HERD_WEIGHINGS_WRITE: 'herd.weighings.write',
	HERD_TRANSFERS_VIEW: 'herd.transfers.view',
	HERD_TRANSFERS_WRITE: 'herd.transfers.write',
	HERD_TRANSFERS_VOID: 'herd.transfers.void',

	HERD_ORDERS_VIEW: 'herd.orders.view',
	HERD_ORDERS_EXECUTE: 'herd.orders.execute',

	BREEDING_SERVICES_VIEW: 'breeding.services.view',
	BREEDING_SERVICES_WRITE: 'breeding.services.write',
	BREEDING_SERVICES_VOID: 'breeding.services.void',
	BREEDING_DIAGNOSIS_VIEW: 'breeding.diagnosis.view',
	BREEDING_DIAGNOSIS_WRITE: 'breeding.diagnosis.write',
	BREEDING_BIRTHS_VIEW: 'breeding.births.view',
	BREEDING_BIRTHS_WRITE: 'breeding.births.write',
	BREEDING_BIRTHS_VOID: 'breeding.births.void',
	BREEDING_WEANING_VIEW: 'breeding.weaning.view',
	BREEDING_WEANING_WRITE: 'breeding.weaning.write',
	BREEDING_WEANING_VOID: 'breeding.weaning.void',

	SETTINGS_COMPANY_VIEW: 'settings.company.view',
	SETTINGS_COMPANY_WRITE: 'settings.company.write',
	SETTINGS_USERS_MANAGE: 'settings.users.manage',
	SETTINGS_STAFF_VIEW: 'settings.staff.view',
	SETTINGS_STAFF_WRITE: 'settings.staff.write',
	SETTINGS_LIVESTOCK_VIEW: 'settings.livestock.view',
	SETTINGS_LIVESTOCK_WRITE: 'settings.livestock.write',
	SETTINGS_SUPPLIES_VIEW: 'settings.supplies.view',
	SETTINGS_SUPPLIES_WRITE: 'settings.supplies.write',
	SETTINGS_AI_MANAGE: 'settings.ai.manage',
	SETTINGS_AI_ACTIVITY_VIEW: 'settings.ai_activity.view',

	HEALTH_EVALUATIONS_VIEW: 'health.evaluations.view',
	HEALTH_EVALUATIONS_WRITE: 'health.evaluations.write',
	HEALTH_PROTOCOLS_VIEW: 'health.protocols.view',
	HEALTH_PROTOCOLS_WRITE: 'health.protocols.write',
	HEALTH_PROTOCOLS_VOID: 'health.protocols.void',
	HEALTH_VETERINARIANS_VIEW: 'health.veterinarians.view',
	HEALTH_VETERINARIANS_WRITE: 'health.veterinarians.write',
	HEALTH_PORTAL_VIEW: 'health.portal.view',
	HEALTH_PORTAL_WRITE: 'health.portal.write'
} as const;

/** Any of the Sanidad submodules: opens the /health hub and its menu entry. */
export const HEALTH_ANY_VIEW = [
	Permission.HEALTH_EVALUATIONS_VIEW,
	Permission.HEALTH_PROTOCOLS_VIEW,
	Permission.HEALTH_VETERINARIANS_VIEW,
	Permission.HEALTH_PORTAL_VIEW
] as const;

/** The professional selector of the evaluation sheet and of a new protocol needs the list too. */
export const VETERINARIANS_LIST = [
	Permission.HEALTH_VETERINARIANS_VIEW,
	Permission.HEALTH_EVALUATIONS_WRITE,
	Permission.HEALTH_PROTOCOLS_WRITE
] as const;

export type PermissionCode = (typeof Permission)[keyof typeof Permission];

/** One code, or several where any of them is enough. */
export type PermissionRequirement = PermissionCode | readonly PermissionCode[];

/** True when the granted codes include any of the required ones; no requirement means open. */
export function satisfies(granted: readonly string[], required?: string | readonly string[] | null): boolean {
	if (required == null) {
		return true;
	}

	const codes: readonly string[] = typeof required === 'string' ? [required] : required;

	return codes.length === 0 || codes.some((code) => granted.includes(code));
}

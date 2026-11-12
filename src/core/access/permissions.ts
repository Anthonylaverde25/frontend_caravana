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

	HERD_ORDERS_VIEW: 'herd.orders.view',
	HERD_ORDERS_EXECUTE: 'herd.orders.execute'
} as const;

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

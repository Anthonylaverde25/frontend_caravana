import type { TableColumn } from '@/components/data-table/SortableHeadRow';
import type { SortValue, TableSort } from '@/components/data-table/tableSort';
import type { Partner } from '@/core/partners/domain/entities/Partner';
import { CUSTOMER_ROLES, SUPPLIER_ROLES, type PartnerRole } from '@/core/partners/domain/entities/PartnerRole';

export type PartnersSortKey = 'name' | 'commercial' | 'cuit' | 'dealings' | 'contact' | 'farms' | 'status';
export type PartnersSort = TableSort<PartnersSortKey>;

const tradesOf = (partner: Partner, verb: string, side: PartnerRole[]): string | null => {
	const goods = side.filter((role) => partner.hasRole(role)).map((role) => (role.endsWith('LIVESTOCK') ? 'hacienda' : 'artículos'));
	return goods.length > 0 ? `${verb} ${goods.join(' y ')}` : null;
};

/** «Vende hacienda y artículos · Compra hacienda»: what the partner does with the company. */
export const dealingsOf = (partner: Partner): string | null =>
	[tradesOf(partner, 'Vende', SUPPLIER_ROLES), tradesOf(partner, 'Compra', CUSTOMER_ROLES)].filter(Boolean).join(' · ') || null;

export const PARTNERS_COLUMNS: TableColumn<PartnersSortKey>[] = [
	{ label: 'Razón social', sortKey: 'name', firstDirection: 'asc' },
	{ label: 'Nombre comercial', width: 158, sortKey: 'commercial', firstDirection: 'asc' },
	{ label: 'CUIT', width: 130, sortKey: 'cuit', firstDirection: 'asc' },
	{ label: 'Qué vende o compra', width: 200, sortKey: 'dealings', firstDirection: 'asc' },
	{ label: 'Contacto', width: 142, sortKey: 'contact', firstDirection: 'asc' },
	{ label: 'Teléfono', width: 152 },
	{ label: 'Campos', width: 84, sortKey: 'farms', align: 'right' },
	{ label: 'Estado', width: 96, sortKey: 'status', firstDirection: 'asc' },
	{ label: 'Acciones', width: 86 }
];

export const PARTNERS_SORT_VALUES: Record<PartnersSortKey, (partner: Partner) => SortValue> = {
	name: (p) => p.name,
	commercial: (p) => p.commercial_name,
	cuit: (p) => p.cuit,
	dealings: dealingsOf,
	contact: (p) => p.default_contact?.name ?? null,
	farms: (p) => p.farms?.length ?? 0,
	status: (p) => (p.is_active ? 'Activo' : 'Inactivo')
};

import { Partner } from '@/core/partners/domain/entities/Partner';
import { PartnerRole } from '@/core/partners/domain/entities/PartnerRole';

export type PartnerChipTone = 'success' | 'info' | 'neutral';

export const EMPTY_PARTNER_VALUE = '—';

/** Human-readable relationship kind derived from the partner's roles. */
export function partnerKindLabel(partner: Partner): string {
	const supplier = partner.isSupplier();
	const customer = partner.isCustomer();

	if (supplier && customer) return 'Cliente y proveedor';
	if (supplier) return 'Proveedor';
	if (customer) return 'Cliente';
	return 'Cliente / Proveedor';
}

export function partnerRoleTone(role: PartnerRole): PartnerChipTone {
	return role.endsWith('ITEMS') ? 'info' : 'neutral';
}

export function formatPartnerDate(value: string | null | undefined): string {
	if (!value) return EMPTY_PARTNER_VALUE;

	const [year, month, day] = value.slice(0, 10).split('-');
	return day && month && year ? `${day}/${month}/${year}` : value;
}

/** Formats farm location from either its concatenated `location` or city/province fields. */
export function farmLocationLabel(farm: { location?: string | null; city?: string | null; province?: string | null }): string {
	if (farm.location) return farm.location;

	const parts = [farm.city, farm.province].filter(Boolean);
	return parts.length > 0 ? parts.join(', ') : EMPTY_PARTNER_VALUE;
}


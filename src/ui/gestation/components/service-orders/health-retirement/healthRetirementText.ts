import type { BullRetiredForHealth } from '@/features/gestation/hooks/useServiceOrderIssuance';

export const formatRetiredOn = (iso: string) => iso.split('-').reverse().join('/');

/** The reason as a field person says it: «manquera», not the catalog label. */
export function retirementReason(bull: BullRetiredForHealth): string {
	switch (bull.reason) {
		case 'LAMENESS_FOOT':
			return 'manquera';
		case 'PENIS_INJURY':
			return 'una lesión peneana';
		case 'LOW_LIBIDO_RINCONERO':
			return 'baja libido';
		case 'SANITARY_REJECTION':
			return 'rechazo sanitario';
		default:
			return bull.reason_label.toLowerCase();
	}
}

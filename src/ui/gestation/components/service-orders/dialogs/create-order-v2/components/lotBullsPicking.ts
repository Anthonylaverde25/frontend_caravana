import { isSelectable, type SireAdmission } from '@/core/caravans/domain/rules/resolveSireAdmission';
import type { BusyBull } from '@/features/gestation/hooks/useServiceOrderIssuance';

/**
 * Whether a bull can be picked for a batch: fit for service and, unless the order is only
 * planned, not serving in another active order (the backend rejects it on confirming).
 */
export function isPickable(admission: SireAdmission, busy: BusyBull | undefined, planning: boolean): boolean {
	return isSelectable(admission) && (busy === undefined || planning);
}

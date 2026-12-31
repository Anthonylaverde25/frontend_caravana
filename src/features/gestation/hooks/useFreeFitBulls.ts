import { useMemo } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import { isBreedingCandidate } from '@/core/caravans/domain/rules/isBreedingCandidate';
import { partitionFitSires } from '@/core/caravans/domain/rules/resolveSireAdmission';
import { isMale } from '@/core/service-orders/domain/rules/lotFemales';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { usePreServiceBulls } from './usePreServiceBulls';
import { useBusyBulls } from './useServiceOrderIssuance';

/** Bulls that may enter a service today (or on the day given): breeders, fit or never evaluated, and in no other order. */
export function useFreeFitBulls(enabled: boolean, onDay?: string): { id: number; tag: string }[] {
	const { activeCompanyId } = useCompany();
	const { data: caravans = [] } = useCaravans(enabled ? activeCompanyId : null, 'all');
	const { data: bullHealth = [] } = usePreServiceBulls();
	const { data: busyBulls } = useBusyBulls(enabled, onDay);

	return useMemo(() => {
		const males = caravans.filter((c) => isMale(c) && isBreedingCandidate(c) && c.id != null);
		const { fit } = partitionFitSires(males, new Map(bullHealth.map((b) => [b.caravan_id, b])));

		return fit.filter((c) => !busyBulls?.has(c.id!)).map((c) => ({ id: c.id!, tag: c.identification }));
	}, [caravans, bullHealth, busyBulls]);
}

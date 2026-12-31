import { useCallback } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import { useBatchTypes } from '@/features/batch-types/hooks/useBatchTypes';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { type BullDestination, bullDestinations } from '@/core/service-orders/domain/rules/bullDestinations';

/** Kept stable while loading: the dialogs fill the destinations again when the list changes. */
const NONE: never[] = [];

/** Which of these batches can take the given bulls, the ones that already hold bulls first. */
export function useBullDestinations(batches: Batch[]): (bullIds: number[]) => BullDestination[] {
	const { activeCompanyId } = useCompany();
	const { data: caravans = NONE } = useCaravans(activeCompanyId);
	const { data: batchTypes = NONE } = useBatchTypes();

	return useCallback(
		(bullIds) => bullDestinations(batches, batchTypes, caravans, bullIds),
		[batches, batchTypes, caravans]
	);
}

import { useEffect, useMemo, useState } from 'react';
import { usePostpartumRest } from '@/features/gestation/hooks/usePostpartumRest';
import { notFitInService } from '@/ui/gestation/components/postpartum-rest/postpartumRestText';
import type { ReleaseBullsWizard } from './useReleaseBullsWizard';

/**
 * The postpartum rest of «Soltar toros»: the empty females of every batch marked that calved too
 * recently, listed before starting, and the user's word for those not fit in this service.
 */
export function useReleaseBullsRest(open: boolean, w: ReleaseBullsWizard) {
	const [accepted, setAccepted] = useState(false);
	const { byFemale, restDays } = usePostpartumRest({
		enabled: open,
		batchIds: w.servedIds,
		method: 'NATURAL',
		startDate: w.plannedStartDate,
		endDate: w.plannedEndDate
	});

	const taken = useMemo(
		() =>
			w.groups
				.filter((g) => w.servedIds.includes(g.batchId))
				.flatMap((g) => g.empty)
				.flatMap((c) => {
					const female = byFemale.get(c.id!);
					return female ? [female] : [];
				}),
		[w.groups, w.servedIds, byFemale]
	);
	const notFitCount = taken.filter(notFitInService).length;

	useEffect(() => {
		setAccepted(false);
	}, [open, notFitCount]);

	return {
		taken,
		restDays,
		accepted,
		setAccepted,
		blocks: notFitCount > 0 && !accepted
	};
}

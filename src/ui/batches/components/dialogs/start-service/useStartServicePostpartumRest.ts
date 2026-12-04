import { useEffect, useMemo, useState } from 'react';
import { usePostpartumRest } from '@/features/gestation/hooks/usePostpartumRest';
import { notFitInService } from '@/ui/gestation/components/postpartum-rest/postpartumRestText';
import type { useStartServiceWizard } from './useStartServiceWizard';

type Wizard = ReturnType<typeof useStartServiceWizard>;

/**
 * The postpartum rest of "Iniciar servicio": the batch's females flagged in the first step, the
 * ones the service takes listed before starting, and the user's word for those not fit in it.
 */
export function useStartServicePostpartumRest(open: boolean, batchId: number | undefined, w: Wizard) {
	const [accepted, setAccepted] = useState(false);

	const { byFemale, restDays } = usePostpartumRest({
		enabled: open && batchId !== undefined,
		batchIds: batchId !== undefined ? [batchId] : [],
		method: w.isAi ? 'AI' : 'NATURAL',
		startDate: w.plannedStartDate,
		endDate: w.plannedEndDate
	});

	const taken = useMemo(() => {
		const ids = w.picksIndividually ? w.selectedFemaleIds : w.serviceableFemales.map((c) => c.id!);
		return ids.flatMap((id) => {
			const female = byFemale.get(id);
			return female ? [female] : [];
		});
	}, [w.picksIndividually, w.selectedFemaleIds, w.serviceableFemales, byFemale]);
	const notFitCount = taken.filter(notFitInService).length;

	useEffect(() => {
		setAccepted(false);
	}, [open, notFitCount]);

	return { byFemale, restDays, taken, accepted, setAccepted, blocks: notFitCount > 0 && !accepted };
}

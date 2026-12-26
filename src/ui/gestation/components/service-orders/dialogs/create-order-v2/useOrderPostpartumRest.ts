import { useEffect, useMemo, useState } from 'react';
import type { LotFemales, OrderSheetMode, ServiceMethodType } from '@/core/service-orders/domain/entities/OrderSheet';
import { lotTargetFemaleIds } from '@/core/service-orders/domain/rules/orderMatings';
import { usePostpartumRest, type PostpartumRestFemale } from '@/features/gestation/hooks/usePostpartumRest';
import { notFitInService } from '@/ui/gestation/components/postpartum-rest/postpartumRestText';
import type { OrderSelection } from './useCreateOrderV2Wizard';
import type { OrderSheetDetails } from './useOrderSheetDetails';

interface Params {
	open: boolean;
	mode: OrderSheetMode;
	type: ServiceMethodType;
	selection: OrderSelection;
	details: OrderSheetDetails;
	femalesByBatch: Map<number, LotFemales>;
}

/**
 * The postpartum rest of a "Nueva orden": every female of the marked batches flagged on her row, the
 * ones the order takes listed in the confirmation, and the user's word for those that would not be
 * fit before the service ends. A registered order already happened: nothing to ask.
 */
export function useOrderPostpartumRest({ open, mode, type, selection, details, femalesByBatch }: Params) {
	const lots = useMemo(() => Array.from(selection.selectedBatches.values()), [selection.selectedBatches]);
	const [accepted, setAccepted] = useState(false);

	const { byFemale, restDays } = usePostpartumRest({
		enabled: open && mode === 'issue',
		batchIds: lots.map((lot) => lot.batchId),
		method: type === 'AI' ? 'AI' : 'NATURAL',
		startDate: details.startDate,
		endDate: details.endDate
	});

	const taken = useMemo<PostpartumRestFemale[]>(
		() =>
			lots
				.flatMap((lot) => lotTargetFemaleIds(lot, femalesByBatch.get(lot.batchId)))
				.flatMap((id) => {
					const female = byFemale.get(id);
					return female ? [female] : [];
				}),
		[lots, femalesByBatch, byFemale]
	);
	const notFitCount = taken.filter(notFitInService).length;

	useEffect(() => {
		setAccepted(false);
	}, [open, notFitCount]);

	return {
		byFemale,
		restDays,
		taken,
		accepted,
		setAccepted,
		/** A female would not be fit in the service and the user has not said to include her. */
		blocks: notFitCount > 0 && !accepted
	};
}

export type OrderPostpartumRest = ReturnType<typeof useOrderPostpartumRest>;

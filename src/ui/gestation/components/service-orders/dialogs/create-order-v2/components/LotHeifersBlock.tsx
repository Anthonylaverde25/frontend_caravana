import { useEffect } from 'react';
import type { SelectedBatchState } from '@/core/service-orders/domain/entities/OrderSheet';
import { useServicePlaceStep } from '@/ui/gestation/components/service-place/useServicePlaceStep';
import type { LotPlaces } from '../useLotPlaces';
import LotQuestionsPortal from './LotQuestionsPortal';

interface LotHeifersBlockProps {
	lot: SelectedBatchState;
	isAi: boolean;
	startDate: string;
	endDate: string;
	maleIds: number[];
	planned: boolean;
	places: LotPlaces;
	named: boolean;
}

/**
 * A batch whose females are picked one by one (AI, controlled service): it has no place to review,
 * and the confirmation only asks what the picked heifers are for now, when they need it.
 */
export default function LotHeifersBlock({
	lot,
	isAi,
	startDate,
	endDate,
	maleIds,
	planned,
	places,
	named
}: LotHeifersBlockProps) {
	const { batchId, batchName, selectedCaravanIds } = lot;
	const step = useServicePlaceStep({
		enabled: selectedCaravanIds.length > 0,
		planning: planned,
		serviceMethod: isAi ? 'AI' : 'NATURAL',
		pickedFemaleIds: selectedCaravanIds,
		batchId,
		startDate,
		endDate: endDate || undefined,
		maleIds
	});

	useEffect(() => {
		places.register(batchId, {
			validate: () => null,
			validateAnswers: () => step.validate(),
			payload: () => ({ place_decisions: step.payload().place_decisions }),
			takeServerErrors: (errors) => step.decisions.takeServerErrors(errors),
			summary: () => []
		});
	});

	useEffect(() => () => places.register(batchId, null), [places, batchId]);

	return (
		<LotQuestionsPortal
			slot={places.questionsSlot}
			outcomeSlot={places.outcomeSlot}
			step={step}
			batchName={named ? batchName : null}
		/>
	);
}

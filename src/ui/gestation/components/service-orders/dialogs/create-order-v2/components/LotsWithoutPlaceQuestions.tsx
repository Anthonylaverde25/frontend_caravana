import type { SelectedBatchState, ServiceMethodType } from '@/core/service-orders/domain/entities/OrderSheet';
import type { OrderSheetDetails } from '../useOrderSheetDetails';
import { lotHasPlace } from '@/core/service-orders/domain/rules/servicePlace';
import type { LotPlaces } from '../useLotPlaces';
import LotHeifersBlock from './LotHeifersBlock';

interface LotsWithoutPlaceQuestionsProps {
	lots: SelectedBatchState[];
	type: ServiceMethodType;
	details: OrderSheetDetails;
	planned: boolean;
	places: LotPlaces;
}

/** The batches of the order that have no paddock to review, each with the questions of its heifers. */
export default function LotsWithoutPlaceQuestions({
	lots,
	type,
	details,
	planned,
	places
}: LotsWithoutPlaceQuestionsProps) {
	const isAi = type === 'AI';

	return lots
		.filter((lot) => !lotHasPlace(type, lot))
		.map((lot) => (
			<LotHeifersBlock
				key={lot.batchId}
				lot={lot}
				isAi={isAi}
				startDate={details.startDate}
				endDate={isAi ? '' : details.endDate}
				maleIds={isAi ? [] : (details.bullsByBatch[lot.batchId] ?? [])}
				planned={planned}
				places={places}
				named={lots.length > 1}
			/>
		));
}

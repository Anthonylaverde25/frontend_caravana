import { useState } from 'react';
import type { CurrentPaddock } from '@/core/paddocks/domain/entities/Paddock';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import type { WaterloggingRequest } from '@/ui/paddocks/components/waterlogging/WaterloggingDialogs';

export type NavigatorBatchRef = { id: number; name: string };
export type NavigatorMovingBatch = NavigatorBatchRef & { currentPaddock: CurrentPaddock | null };

/**
 * The dialogs the navigator opens, owned by the view so the paddock sheet and the batch sheet share
 * one instance of each. Only the open one is mounted.
 */
export function useHerdNavigatorActions() {
	const [addingTo, setAddingTo] = useState<number | null>(null);
	const [weighing, setWeighing] = useState<number | null>(null);
	const [consumingIn, setConsumingIn] = useState<number | null>(null);
	const [taggingIn, setTaggingIn] = useState<number | null>(null);
	const [serviceFor, setServiceFor] = useState<NavigatorBatchRef | null>(null);
	const [moving, setMoving] = useState<NavigatorMovingBatch | null>(null);
	const [rotating, setRotating] = useState<PaddockOccupancy | null>(null);
	const [releasingIn, setReleasingIn] = useState<PaddockOccupancy | null>(null);
	const [weighingPaddock, setWeighingPaddock] = useState<PaddockOccupancy | null>(null);
	const [waterlogging, setWaterlogging] = useState<WaterloggingRequest | null>(null);
	const [serviceOrderId, setServiceOrderId] = useState<number | null>(null);

	return {
		addingTo,
		weighing,
		consumingIn,
		taggingIn,
		serviceFor,
		moving,
		rotating,
		releasingIn,
		weighingPaddock,
		waterlogging,
		serviceOrderId,
		addCaravans: setAddingTo,
		weigh: setWeighing,
		consume: setConsumingIn,
		tagCalves: setTaggingIn,
		startService: setServiceFor,
		move: setMoving,
		rotate: setRotating,
		releaseBulls: setReleasingIn,
		weighPaddock: setWeighingPaddock,
		recordWater: setWaterlogging,
		openServiceOrder: setServiceOrderId,
		close: () => {
			setAddingTo(null);
			setWeighing(null);
			setConsumingIn(null);
			setTaggingIn(null);
			setServiceFor(null);
			setMoving(null);
			setRotating(null);
			setReleasingIn(null);
			setWeighingPaddock(null);
			setWaterlogging(null);
			setServiceOrderId(null);
		}
	};
}

export type HerdNavigatorActions = ReturnType<typeof useHerdNavigatorActions>;

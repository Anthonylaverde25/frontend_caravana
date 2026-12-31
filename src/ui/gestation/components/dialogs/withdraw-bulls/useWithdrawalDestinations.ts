import { useEffect, useMemo, useRef, useState } from 'react';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import type { BullDestination } from '@/core/service-orders/domain/rules/bullDestinations';
import { BullOrigin, useServiceOrderBullOrigins } from '@/features/gestation/hooks/useServiceOrderBullOrigins';

export type DestinationMode = 'COMMON' | 'INDIVIDUAL';

/** The batch a bull came from, when it is still a batch he can go back to. */
function knownOrigin(
	bull: Caravan,
	origins: Map<number, BullOrigin> | undefined,
	batches: BullDestination[]
): number | null {
	const batchId = origins?.get(bull.id)?.batch_id ?? null;
	return batchId !== null && batches.some((b) => b.id === batchId) ? batchId : null;
}

/**
 * Where the bulls go when the torada is withdrawn. Each one is offered the batch he came from, as
 * his movements record it; a bull of unknown origin starts empty and the user picks. Nothing is
 * guessed from batch names.
 */
export function useWithdrawalDestinations(
	open: boolean,
	orderId: number | undefined,
	bulls: Caravan[],
	/** The batches that can take the given bulls. */
	destinationsFor: (bullIds: number[]) => BullDestination[]
) {
	const { data: origins } = useServiceOrderBullOrigins(orderId, open);
	const [mode, setMode] = useState<DestinationMode>('COMMON');
	const [common, setCommon] = useState<number | ''>('');
	const [individual, setIndividual] = useState<Record<number, number>>({});
	const touched = useRef(false);

	const originByBull = useMemo(
		() => new Map(bulls.map((bull) => [bull.id, knownOrigin(bull, origins, destinationsFor([bull.id]))])),
		[bulls, origins, destinationsFor]
	);

	// Filled from the origins until the user changes something; the origins load after opening.
	useEffect(() => {
		if (!open) {
			touched.current = false;
			return;
		}

		if (touched.current) return;

		const known = Object.fromEntries(
			[...originByBull].filter((entry): entry is [number, number] => entry[1] !== null)
		) as Record<number, number>;
		const distinct = new Set(Object.values(known));
		const allKnown = bulls.length > 0 && Object.keys(known).length === bulls.length;

		setIndividual(known);

		if (allKnown && distinct.size === 1) {
			setMode('COMMON');
			setCommon([...distinct][0]);
		} else {
			setMode(distinct.size > 0 ? 'INDIVIDUAL' : 'COMMON');
			setCommon('');
		}
	}, [open, originByBull, bulls.length]);

	const changeMode = (next: DestinationMode) => {
		touched.current = true;
		setMode(next);
	};

	const changeCommon = (batchId: number) => {
		touched.current = true;
		setCommon(batchId);
		setIndividual(Object.fromEntries(bulls.map((bull) => [bull.id, batchId])));
	};

	const changeIndividual = (bullId: number, batchId: number) => {
		touched.current = true;
		setIndividual((prev) => ({ ...prev, [bullId]: batchId }));
	};

	/** The bulls still without a destination, checked on "Confirmar". */
	const missing = mode === 'COMMON' ? (common === '' ? bulls : []) : bulls.filter((bull) => !individual[bull.id]);

	const payload =
		mode === 'COMMON'
			? { defaultDestinationBatchId: Number(common) }
			: {
					bullDestinations: bulls.map((bull) => ({
						male_caravan_id: bull.id,
						destination_batch_id: individual[bull.id]
					}))
				};

	return {
		mode,
		common,
		individual,
		originByBull,
		destinationsFor,
		missing,
		payload,
		changeMode,
		changeCommon,
		changeIndividual
	};
}

export type WithdrawalDestinations = ReturnType<typeof useWithdrawalDestinations>;

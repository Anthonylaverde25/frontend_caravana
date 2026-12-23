import { useCallback, useState } from 'react';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';

/** A batch that can be moved from the map; `fromId` is null when it is in no paddock. */
export interface MovableBatch {
	id: number;
	name: string;
	heads: number;
	fromId: number | null;
}

/** What is known of the move so far: the batch, the destination, or none of them yet. */
export interface MapMove {
	batch: MovableBatch | null;
	toId: number | null;
	/** Several batches in the tapped paddock: the list shows only those. */
	fromPaddockId: number | null;
}

const EMPTY_MOVE: MapMove = { batch: null, toId: null, fromPaddockId: null };

export const movableBatchesOf = (paddock: PaddockOccupancy): MovableBatch[] =>
	paddock.batches.map(({ id, name, heads }) => ({ id, name, heads, fromId: paddock.id }));

/** Moving a batch with the map: which batch, where to, and what a click on a paddock means meanwhile. */
export function usePaddocksMapMove(occupancyById: Map<number, PaddockOccupancy>) {
	const [move, setMove] = useState<MapMove | null>(null);

	const start = useCallback((known: Partial<MapMove> = {}) => setMove({ ...EMPTY_MOVE, ...known }), []);
	const cancel = useCallback(() => setMove(null), []);
	const chooseBatch = useCallback((batch: MovableBatch) => setMove((m) => m && { ...m, batch }), []);
	const chooseDestination = useCallback((toId: number | null) => setMove((m) => m && { ...m, toId }), []);

	/** A paddock clicked while moving: the origin until there is a batch, the destination afterwards. */
	const tap = useCallback(
		(paddockId: number) => {
			const paddock = occupancyById.get(paddockId);

			// An archived paddock neither gives nor receives batches.
			if (!paddock) return;

			setMove((m) => {
				if (!m) return m;

				if (m.batch) return m.batch.fromId === paddockId ? m : { ...m, toId: paddockId };

				if (m.toId === paddockId || paddock.batches.length === 0) return m;

				const batches = movableBatchesOf(paddock);

				return batches.length === 1 ? { ...m, batch: batches[0] } : { ...m, fromPaddockId: paddockId };
			});
		},
		[occupancyById]
	);

	return { move, start, cancel, chooseBatch, chooseDestination, tap };
}

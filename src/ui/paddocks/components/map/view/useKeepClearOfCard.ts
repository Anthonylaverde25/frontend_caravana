import { useEffect } from 'react';
import type { LngLat } from '@/core/paddocks/domain/entities/PaddockBoundary';
import { useFieldMap } from '@/components/field-map/fieldMapContext';

/** Card and map buttons on the right edge, plus half a label. */
const COVERED_RIGHT = 490;
/** Below this width the card sits at the bottom instead (theme's `sm` minus the page margins). */
const CARD_BESIDE_FROM = 540;

/** Slides the map when the chosen paddock would end up under its own card. */
export function useKeepClearOfCard(paddockId: number | null, centroid: LngLat | null) {
	const map = useFieldMap();

	useEffect(() => {
		if (!map || !centroid) return;

		const { clientWidth: width, clientHeight: height } = map.getContainer();
		const { x, y } = map.project(centroid);

		if (width >= CARD_BESIDE_FROM) {
			const limit = Math.max(width - COVERED_RIGHT, width / 4);

			if (x > limit) map.panBy([x - limit, 0]);
		} else if (y > height * 0.3) {
			map.panBy([0, y - height * 0.3]);
		}
		// Only when another paddock is chosen: afterwards the user moves the map freely.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [map, paddockId]);
}

import { useEffect, useState } from 'react';
import { useFieldMap } from '@/components/field-map/fieldMapContext';
import type { PaddockPill } from './PaddockMapPill';

const PILL_HEIGHT = 42;
const PILL_CHROME = 38;
const CHAR_WIDTH = 5.9;
const DROP_WIDTH = 26;

const widthOf = (pill: PaddockPill) =>
	PILL_CHROME + (pill.water ? DROP_WIDTH : 0) + CHAR_WIDTH * Math.max(pill.name.length, pill.line.length);

/**
 * Labels that would cover another one at the current zoom. The selected paddock wins, then the
 * largest; the rest come back when zooming in, and their outlines stay clickable meanwhile.
 */
export function useHiddenPills(pills: PaddockPill[], selectedId: number | null): Set<number> {
	const map = useFieldMap();
	const [hidden, setHidden] = useState<Set<number>>(new Set());

	useEffect(() => {
		if (!map) return undefined;

		const update = () => {
			const shown: { x: number; y: number; width: number }[] = [];
			const next = new Set<number>();
			const byPriority = [...pills].sort(
				(a, b) => Number(b.paddockId === selectedId) - Number(a.paddockId === selectedId) || b.areaHa - a.areaHa
			);

			byPriority.forEach((pill) => {
				const { x, y } = map.project(pill.centroid);
				const width = widthOf(pill);
				const collides = shown.some(
					(other) => Math.abs(other.x - x) < (other.width + width) / 2 && Math.abs(other.y - y) < PILL_HEIGHT
				);

				if (collides) next.add(pill.paddockId);
				else shown.push({ x, y, width });
			});
			setHidden((current) =>
				current.size === next.size && [...next].every((id) => current.has(id)) ? current : next
			);
		};

		update();
		map.on('zoom', update);
		map.on('moveend', update);

		return () => {
			map.off('zoom', update);
			map.off('moveend', update);
		};
	}, [map, pills, selectedId]);

	return hidden;
}

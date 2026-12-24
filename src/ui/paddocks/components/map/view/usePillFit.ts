import { useEffect, useState } from 'react';
import { useFieldMap } from '@/components/field-map/fieldMapContext';
import type { PaddockPill } from './PaddockMapPill';

/** Whole, without the plants of its use, or none at all. */
export type PillSize = 'full' | 'short' | 'hidden';

export interface PillFit {
	size: PillSize;
	/** Pixels up (negative) or down from the middle of its paddock, to clear a neighbour. */
	shift: number;
}

export const CENTERED: PillFit = { size: 'full', shift: 0 };

const PILL_HEIGHT = 42;
/** Padding, dot and the gap between them, as drawn by `PaddockMapPill`. */
const PILL_CHROME = 33;
/** The name goes in bold, so its letters take more room than those of the line. */
const NAME_CHAR_WIDTH = 6.7;
const LINE_CHAR_WIDTH = 5.9;
const DROP_WIDTH = 26;
/** Farther than this a label no longer tells which paddock it names. */
const MAX_SHIFT = 28;

interface PlacedPill {
	pill: PaddockPill;
	x: number;
	y: number;
	size: 'full' | 'short';
	shift: number;
}

function widthOf({ pill, size }: PlacedPill): number {
	const line = size === 'full' ? pill.line : pill.shortLine;

	const text = Math.max(pill.name.length * NAME_CHAR_WIDTH, line.length * LINE_CHAR_WIDTH);

	return PILL_CHROME + (pill.water ? DROP_WIDTH : 0) + text;
}

const collide = (a: PlacedPill, b: PlacedPill) =>
	Math.abs(a.x - b.x) < (widthOf(a) + widthOf(b)) / 2 && Math.abs(a.y - b.y) < PILL_HEIGHT;

/** The nearest place, just above or below a label in the way, where this one covers none. */
function nudged(label: PlacedPill, placed: PlacedPill[]): PlacedPill | null {
	const moved = placed
		.filter((other) => collide(label, other))
		.flatMap((other) => [other.y - PILL_HEIGHT, other.y + PILL_HEIGHT])
		.map((y) => ({ ...label, y, shift: Math.round(y - label.y) }))
		.filter(({ shift }) => Math.abs(shift) <= MAX_SHIFT)
		.sort((a, b) => Math.abs(a.shift) - Math.abs(b.shift));

	return moved.find((candidate) => !placed.some((other) => collide(candidate, other))) ?? null;
}

/** The size and place of each label, given from the most to the least important. */
function fitPills(pills: PaddockPill[], project: (pill: PaddockPill) => { x: number; y: number }) {
	const placed: PlacedPill[] = [];
	const fit = new Map<number, PillFit>();

	pills.forEach((pill) => {
		const { x, y } = project(pill);
		const full: PlacedPill = { pill, x, y, size: 'full', shift: 0 };
		const short: PlacedPill = { pill, x, y, size: 'short', shift: 0 };
		const fits = (candidate: PlacedPill) => !placed.some((other) => collide(candidate, other));

		if (fits(full)) {
			placed.push(full);
			return;
		}

		// A neighbour gives up its plants when that is what makes room for one more name.
		const inTheWay = placed.filter((other) => collide(short, other));

		if (inTheWay.some((other) => collide(short, { ...other, size: 'short' }))) {
			const beside = nudged(full, placed) ?? nudged(short, placed);

			if (beside) placed.push(beside);
			else fit.set(pill.paddockId, { size: 'hidden', shift: 0 });

			return;
		}

		inTheWay.forEach((other) => {
			other.size = 'short';
		});
		placed.push(short);
	});
	placed.forEach(({ pill, size, shift }) => fit.set(pill.paddockId, { size, shift }));

	return fit;
}

/**
 * How much of each label fits, and where, at the current zoom without covering another. The selected paddock goes
 * first, then the largest; a hidden one comes back when zooming in, and its outline stays clickable.
 */
export function usePillFit(pills: PaddockPill[], selectedId: number | null): Map<number, PillFit> {
	const map = useFieldMap();
	const [fit, setFit] = useState<Map<number, PillFit>>(new Map());

	useEffect(() => {
		if (!map) return undefined;

		const byPriority = [...pills].sort(
			(a, b) => Number(b.paddockId === selectedId) - Number(a.paddockId === selectedId) || b.areaHa - a.areaHa
		);
		const update = () => {
			const next = fitPills(byPriority, (pill) => map.project(pill.centroid));

			setFit((current) =>
				current.size === next.size &&
				[...next].every(([id, { size, shift }]) => {
					const now = current.get(id);

					return now?.size === size && now.shift === shift;
				})
					? current
					: next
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

	return fit;
}

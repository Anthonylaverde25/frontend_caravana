import { type RefObject, useLayoutEffect, useRef, useState } from 'react';

/** Room kept for the «Más» button once something is left out. */
const MORE_WIDTH = 76;

/**
 * How many entries of a row fit in its width. `measureRef` goes on a hidden copy with every entry,
 * so the widths are known even for the ones that are out.
 */
export default function useVisibleCount(
	total: number,
	gap: number,
	/** The entry on screen: its name is bolder, so the widths change with it. */
	activeId?: string
): { rowRef: RefObject<HTMLDivElement | null>; measureRef: RefObject<HTMLDivElement | null>; count: number } {
	const rowRef = useRef<HTMLDivElement | null>(null);
	const measureRef = useRef<HTMLDivElement | null>(null);
	const [count, setCount] = useState(total);

	useLayoutEffect(() => {
		const row = rowRef.current;
		const measure = measureRef.current;

		if (!row || !measure) return undefined;

		const update = () => {
			const widths = Array.from(measure.children, (child) => child.getBoundingClientRect().width + gap);
			const fitting = (room: number) => {
				let used = 0;

				return widths.filter((width) => (used += width) <= room + gap).length;
			};
			const all = fitting(row.clientWidth);

			setCount(all === widths.length ? all : fitting(row.clientWidth - MORE_WIDTH));
		};
		const observer = new ResizeObserver(update);
		observer.observe(row);
		// The names change width when the font arrives.
		observer.observe(measure);
		update();

		return () => observer.disconnect();
	}, [total, gap, activeId]);

	return { rowRef, measureRef, count };
}

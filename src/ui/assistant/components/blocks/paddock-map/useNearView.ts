import { type RefObject, useEffect, useState } from 'react';

/**
 * True while the element is on screen or close to it. Unlike useMountWhenNear it goes back to false:
 * browsers keep only a few WebGL maps alive, and a long chat can hold more than that.
 */
export function useNearView(ref: RefObject<Element | null>, margin = 300): boolean {
	const [near, setNear] = useState(false);

	useEffect(() => {
		const element = ref.current;

		if (!element) return undefined;

		const observer = new IntersectionObserver((entries) => setNear(entries[entries.length - 1].isIntersecting), {
			rootMargin: `${margin}px 0px`
		});
		observer.observe(element);

		return () => observer.disconnect();
	}, [ref, margin]);

	return near;
}

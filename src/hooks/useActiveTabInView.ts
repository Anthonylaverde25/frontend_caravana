import { useEffect, useRef } from 'react';

/** For a strip of tabs or choices that slides on a phone: brings the current or pressed one into sight. */
export function useActiveTabInView<T extends HTMLElement>(value: string) {
	const ref = useRef<T>(null);

	useEffect(() => {
		const strip = ref.current;
		const tab = strip?.querySelector<HTMLElement>('[aria-current="page"], [aria-pressed="true"]');

		if (!strip || !tab || strip.scrollWidth <= strip.clientWidth) return;

		const offset = tab.getBoundingClientRect().left - strip.getBoundingClientRect().left;
		strip.scrollBy({ left: offset - (strip.clientWidth - tab.offsetWidth) / 2 });
	}, [value]);

	return ref;
}

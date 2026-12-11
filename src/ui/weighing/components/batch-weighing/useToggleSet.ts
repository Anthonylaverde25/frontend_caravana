import { useCallback, useState } from 'react';

/** A set of keys switched on and off, such as the categories weighed together. */
export function useToggleSet() {
	const [keys, setKeys] = useState<Set<string>>(new Set());

	const toggle = useCallback((key: string, on: boolean) => {
		setKeys((prev) => {
			const next = new Set(prev);

			if (on) next.add(key);
			else next.delete(key);

			return next;
		});
	}, []);

	/** Drops every key that matches, or all of them. */
	const clear = useCallback((match?: (key: string) => boolean) => {
		setKeys((prev) => (match ? new Set([...prev].filter((key) => !match(key))) : new Set()));
	}, []);

	return { keys, toggle, clear };
}

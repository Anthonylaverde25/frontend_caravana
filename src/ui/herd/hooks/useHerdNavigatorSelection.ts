import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';

export type HerdNavigatorSelection = { kind: 'paddock'; id: number } | { kind: 'batch'; id: number } | null;

const PADDOCK_PARAM = 'paddock';
const BATCH_PARAM = 'batch';

/**
 * What the detail sheet shows, kept in the URL (`?paddock=3` or `?batch=4`) so a reload or a shared
 * link opens the same paddock or batch. The other params (the hub tab) stay as they are.
 */
export function useHerdNavigatorSelection() {
	const [searchParams, setSearchParams] = useSearchParams();

	const selection = useMemo<HerdNavigatorSelection>(() => {
		const batch = Number(searchParams.get(BATCH_PARAM));

		if (batch > 0) return { kind: 'batch', id: batch };

		const paddock = Number(searchParams.get(PADDOCK_PARAM));

		if (paddock > 0) return { kind: 'paddock', id: paddock };

		return null;
	}, [searchParams]);

	const select = useCallback(
		(next: HerdNavigatorSelection) => {
			setSearchParams(
				(prev) => {
					const params = new URLSearchParams(prev);
					params.delete(PADDOCK_PARAM);
					params.delete(BATCH_PARAM);

					if (next) params.set(next.kind === 'batch' ? BATCH_PARAM : PADDOCK_PARAM, String(next.id));

					return params;
				},
				{ replace: true }
			);
		},
		[setSearchParams]
	);

	const selectPaddock = useCallback((id: number) => select({ kind: 'paddock', id }), [select]);
	const selectBatch = useCallback((id: number) => select({ kind: 'batch', id }), [select]);

	return { selection, selectPaddock, selectBatch };
}

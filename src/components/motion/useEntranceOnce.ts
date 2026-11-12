import { useEffect, useState } from 'react';

/**
 * Whether a view's entrance cascade should still play. It plays from the moment the content is
 * `ready` (e.g. its data arrived and the skeleton is gone) for `durationMs`, and never again while the
 * component stays mounted: filtering, re-rendering or new rows don't replay it.
 */
export function useEntranceOnce(durationMs: number, ready = true): boolean {
	const [done, setDone] = useState(false);

	useEffect(() => {
		if (!ready || done) return undefined;

		const timer = window.setTimeout(() => setDone(true), durationMs);
		return () => window.clearTimeout(timer);
	}, [ready, done, durationMs]);

	return ready && !done;
}

export default useEntranceOnce;

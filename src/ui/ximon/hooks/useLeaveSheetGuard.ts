import { useCallback, useRef, useState } from 'react';

/**
 * Runs a navigation away from the sheet flow right away, or holds it behind a confirmation while
 * a reading waits for review.
 */
export function useLeaveSheetGuard(inReview: boolean) {
	const pendingRef = useRef<(() => void) | null>(null);
	const [asking, setAsking] = useState(false);

	const guard = useCallback(
		(leave: () => void) => {
			if (!inReview) {
				leave();
				return;
			}

			pendingRef.current = leave;
			setAsking(true);
		},
		[inReview]
	);

	const stay = useCallback(() => {
		pendingRef.current = null;
		setAsking(false);
	}, []);

	const leave = useCallback(() => {
		const pending = pendingRef.current;
		pendingRef.current = null;
		setAsking(false);
		pending?.();
	}, []);

	return { guard, asking, stay, leave };
}

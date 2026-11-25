import { useCallback, useEffect, useRef, useState } from 'react';
import { missingCountOf, type MissingFate } from '@/ui/entry-orders/components/reception/MissingHeadPanel';
import type { Ing03FooterProposal } from './ing03Footer';

/**
 * "Faltan N" of a scanned ING-03: by default the head left arrive later. When the foot of the sheet
 * says some died on the way, it opens proposing them as "No van a llegar", with the reason written.
 * Once the reviewer touches the panel, the proposal no longer overrides what they chose; a new sheet
 * (another order or R-number) starts over.
 */
export const useIng03MissingHead = (left: number, proposal: Ing03FooterProposal | null, sheetKey: string) => {
	const [fate, setFateState] = useState<MissingFate>('LATER');
	const [count, setCountState] = useState('');
	const [reason, setReasonState] = useState('');
	const touched = useRef(false);

	useEffect(() => {
		touched.current = false;
	}, [sheetKey]);

	useEffect(() => {
		if (touched.current) return;

		setFateState(proposal ? 'MISSING' : 'LATER');
		setCountState(proposal ? String(proposal.count) : '');
		setReasonState(proposal?.reason ?? '');
	}, [proposal?.count, proposal?.reason, sheetKey]); // eslint-disable-line react-hooks/exhaustive-deps

	const setFate = useCallback(
		(next: MissingFate) => {
			touched.current = true;
			setFateState(next);
			setCountState((prev) => (next === 'MISSING' && prev === '' ? String(left) : prev));
		},
		[left]
	);
	const setCount = useCallback((next: string) => {
		touched.current = true;
		setCountState(next);
	}, []);
	const setReason = useCallback((next: string) => {
		touched.current = true;
		setReasonState(next);
	}, []);

	return {
		fate,
		count,
		reason,
		setFate,
		setCount,
		setReason,
		missing: { count: missingCountOf(fate, count, left), reason },
		/** The panel still shows what the foot proposed. */
		hint: !touched.current && proposal ? proposal.hint : null
	};
};

export default useIng03MissingHead;

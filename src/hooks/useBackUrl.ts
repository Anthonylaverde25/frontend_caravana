import { useMemo } from 'react';
import { useLocation } from 'react-router';

/** Navigation state that tells a detail page where it was opened from. */
export interface OriginState {
	from: string;
}

/** The screen the user is on (tab and filters included), to hand to the detail page it opens. */
export function useOriginState(): OriginState {
	const { pathname, search } = useLocation();

	return useMemo(() => ({ from: pathname + search }), [pathname, search]);
}

/** Where the «Volver» of a detail page goes: the screen it was opened from, or its list. */
export function useBackUrl(listUrl: string): string {
	const { state } = useLocation();

	return (state as Partial<OriginState> | null)?.from ?? listUrl;
}

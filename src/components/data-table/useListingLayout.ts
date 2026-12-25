import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

/** The listing as a data table (default) or as the screen drew it before: both stay while the team compares them. */
export type ListingLayout = 'table' | 'list';

/** Same URL param as Potreros, so the choice survives a reload and travels with the link. */
const LAYOUT_PARAM = 'layout';

export function useListingLayout(): [ListingLayout, (next: ListingLayout) => void] {
	const [searchParams, setSearchParams] = useSearchParams();
	const layout: ListingLayout = searchParams.get(LAYOUT_PARAM) === 'list' ? 'list' : 'table';

	const setLayout = useCallback(
		(next: ListingLayout) =>
			setSearchParams(
				(params) => {
					if (next === 'table') params.delete(LAYOUT_PARAM);
					else params.set(LAYOUT_PARAM, next);

					return params;
				},
				{ replace: true }
			),
		[setSearchParams]
	);

	return [layout, setLayout];
}

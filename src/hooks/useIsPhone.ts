import useMediaQuery from '@mui/material/useMediaQuery';

/** Below the `sm` breakpoint: one column, and tables drawn as cards. */
export const PHONE_QUERY = '@media screen and (max-width:599.95px)';

/** True on a phone held upright. Prefer an `sx` breakpoint; use this when the markup itself changes. */
export function useIsPhone(): boolean {
	return useMediaQuery(PHONE_QUERY, { noSsr: true });
}

export default useIsPhone;

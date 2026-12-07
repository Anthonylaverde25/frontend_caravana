import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { PRINTABLE_SHEETS_PARAM } from '../ximonRoutes';

/** Open state of the "Planillas para imprimir" dialog, kept in the URL so it survives a reload. */
export function usePrintableSheets() {
	const [searchParams, setSearchParams] = useSearchParams();
	const isOpen = searchParams.get(PRINTABLE_SHEETS_PARAM) === '1';

	const setOpen = useCallback(
		(open: boolean) => {
			setSearchParams(
				(current) => {
					const next = new URLSearchParams(current);

					if (open) next.set(PRINTABLE_SHEETS_PARAM, '1');
					else next.delete(PRINTABLE_SHEETS_PARAM);

					return next;
				},
				{ replace: true }
			);
		},
		[setSearchParams]
	);

	return {
		isOpen,
		open: useCallback(() => setOpen(true), [setOpen]),
		close: useCallback(() => setOpen(false), [setOpen])
	};
}

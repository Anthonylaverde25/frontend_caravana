import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { documentFromNavigationState } from '../ximonRoutes';

/**
 * Reads, once, the document "Cargar documento" handed over in the navigation state, then clears
 * that state so a reload or a back navigation does not read it again.
 */
export function useIncomingSheetDocument(onDocument: (document: File) => void): void {
	const location = useLocation();
	const navigate = useNavigate();
	const handledKeyRef = useRef<string | null>(null);
	const onDocumentRef = useRef(onDocument);
	onDocumentRef.current = onDocument;

	useEffect(() => {
		const incoming = documentFromNavigationState(location.state);

		if (!incoming || handledKeyRef.current === location.key) return;

		handledKeyRef.current = location.key;
		navigate({ pathname: location.pathname, search: location.search }, { replace: true, state: null });
		onDocumentRef.current(incoming);
	}, [location.key, location.state, location.pathname, location.search, navigate]);
}

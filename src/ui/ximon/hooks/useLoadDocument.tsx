import { useCallback, useRef } from 'react';
import type { ChangeEvent, ReactElement } from 'react';
import { useNavigate } from 'react-router';
import { SHEET_FILE_TYPES, XIMON_SHEET_ROUTE, type XimonSheetNavigationState } from '../ximonRoutes';

export interface LoadDocument {
	/** Opens the operating system's file picker. */
	openPicker: () => void;
	/** Sends a document to the sheet flow, which reads it and shows the review. */
	loadDocument: (document: File) => void;
	/** Hidden file input; render it once next to whatever calls `openPicker`. */
	input: ReactElement;
}

/**
 * "Cargar documento": a photo or PDF of a field sheet opens the sheet flow from anywhere in XIMON,
 * without starting a new flow first. The template is detected from the printed code.
 */
export function useLoadDocument(): LoadDocument {
	const navigate = useNavigate();
	const inputRef = useRef<HTMLInputElement>(null);

	const loadDocument = useCallback(
		(document: File) => {
			const state: XimonSheetNavigationState = { document };
			navigate(XIMON_SHEET_ROUTE, { state });
		},
		[navigate]
	);

	const openPicker = useCallback(() => inputRef.current?.click(), []);

	const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
		const chosen = event.target.files?.[0];
		// Clearing the value lets the same file be chosen again later.
		event.target.value = '';

		if (chosen) loadDocument(chosen);
	};

	const input = (
		<input
			ref={inputRef}
			type="file"
			accept={SHEET_FILE_TYPES}
			hidden
			onChange={handleChange}
		/>
	);

	return { openPicker, loadDocument, input };
}

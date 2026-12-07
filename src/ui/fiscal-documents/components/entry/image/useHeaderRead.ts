import { useCallback, useRef, useState } from 'react';
import { FiscalDocumentType } from '@/core/fiscal/domain/entities/FiscalCatalog';
import { ReadDiscrepancy } from '@/core/fiscal/domain/entities/FiscalDocument';
import { ProviderRecognition, ReadHeader } from '@/core/fiscal/domain/entities/ProviderRecognition';
import { FiscalHeaderState } from '../fiscalEntryState';
import { HeaderDefaults, HeaderMarks, headerFromRead, readDiscrepancies } from './headerFromRead';

/**
 * The header read from an image on the sheet (Delivery H): fills what is still empty or at its
 * default, keeps the marks shown under each field, and builds the record of the choices made on
 * a difference (D8).
 */
export function useHeaderRead(
	header: FiscalHeaderState,
	setHeader: (patch: Partial<FiscalHeaderState>) => void,
	types: FiscalDocumentType[],
	defaults: HeaderDefaults
) {
	const [marks, setMarks] = useState<HeaderMarks>({});
	const [read, setRead] = useState<ReadHeader | null>(null);
	// The reading answers seconds later: it applies over the sheet as it is by then.
	const latest = useRef(header);
	latest.current = header;

	const clear = useCallback(() => {
		setMarks({});
		setRead(null);
	}, []);

	const apply = useCallback(
		(recognition: ProviderRecognition) => {
			if (!recognition.header) {
				clear();
				return;
			}

			const result = headerFromRead(recognition.header, recognition.lines, latest.current, defaults, types);
			setMarks(result.marks);
			setRead(recognition.header);

			if (Object.keys(result.patch).length > 0) setHeader(result.patch);
		},
		[clear, defaults, setHeader, types]
	);

	/** D8, at register: every field that differed, with what the sheet holds; the issuer by its CUIT. */
	const discrepancies = (providerCuit: string | null): ReadDiscrepancy[] => {
		const issuer = read?.issuerCuit;

		return [
			...readDiscrepancies(marks, header, types),
			...(issuer?.status === 'DIFFERENT'
				? [{ field: 'issuer_cuit' as const, printed: issuer.printed, qr: issuer.qr, chosen: providerCuit }]
				: [])
		];
	};

	return { marks, read, apply, clear, discrepancies };
}

export type HeaderRead = ReturnType<typeof useHeaderRead>;

import { useCallback, useState } from 'react';
import type { SheetReading } from '@/core/work-templates/domain/entities/SheetReading';
import { wrongTemplateProblem } from '@/core/work-templates/domain/rules/sheetReading';
import { scannedSheetRepository } from '@/features/work-templates/scannedSheetRepository';

/** One more page of the sheet under review: its photo is read, and taken only if it is of `code`. */
export function useSheetPageReading(code: string) {
	const [isIdentifying, setIsIdentifying] = useState(false);
	const [pageError, setPageError] = useState<string | null>(null);

	/** What `take` answers; `wrong_template` for a page of another one, null when it could not be read. */
	const readPage = useCallback(
		async <T>(
			file: File,
			take: (reading: SheetReading, previewUrl: string) => T
		): Promise<T | 'wrong_template' | null> => {
			setIsIdentifying(true);
			setPageError(null);

			try {
				const reading = await scannedSheetRepository.read(file);
				const problem = wrongTemplateProblem(reading, code, file.name);

				if (problem) {
					setPageError(problem);
					return 'wrong_template';
				}

				return take(reading, URL.createObjectURL(file));
			} catch (error) {
				setPageError((error as Error).message || 'No se pudo analizar la hoja.');
				return null;
			} finally {
				setIsIdentifying(false);
			}
		},
		[code]
	);

	return { isIdentifying, pageError, setPageError, readPage };
}

import { useState } from 'react';
import { SheetNotSavedError } from '@/core/work-templates/domain/errors/SheetErrors';
import { repairOf, type SheetRepair, withRowEdited } from '@/core/work-templates/domain/rules/sheetRepair';

/** A sheet the server refuses goes to the repair screen: what it objected to, until it is saved. */
export function useSheetRepair() {
	const [repair, setRepair] = useState<SheetRepair | null>(null);

	/** Sends the sheet. Null when it was refused; any other failure is thrown. */
	const sending = async <T>(
		send: () => Promise<T>,
		rowIds: string[],
		fieldOf?: (field: string) => string
	): Promise<T | null> => {
		try {
			const result = await send();
			setRepair(null);

			return result;
		} catch (error) {
			if (!(error instanceof SheetNotSavedError) || !error.refusal) throw error;

			setRepair(repairOf(error.refusal, rowIds, fieldOf));

			return null;
		}
	};

	const markRowEdited = (rowId: string) => setRepair((prev) => prev && withRowEdited(prev, rowId));

	return { repair, sending, markRowEdited };
}

import { type AskWeaning, withWeaningAnswer } from '@/core/transfer-orders/application/withWeaningAnswer';
import { MotherCalfSeparationError } from '@/core/transfer-orders/domain/errors/TransferErrors';
import type { Cact01SuccessResult } from '../../domain/entities/Cact01Sheet';
import type { IScannedSheetRepository } from '../../domain/repositories/IScannedSheetRepository';
import type { Cact01Payload } from '../../domain/rules/cact01Sheet';

/**
 * Confirms a CACT-01 sheet. When it parts mothers from their calves it asks how they are weaned and
 * confirms the same sheet with the answer; left unanswered, the question is one more objection to
 * the sheet, for the repair screen.
 */
export class ConfirmCact01UseCase {
	constructor(private readonly sheets: Pick<IScannedSheetRepository, 'confirmCact01'>) {}

	async execute(sheet: Cact01Payload, askWeaning: AskWeaning): Promise<Cact01SuccessResult> {
		try {
			return await withWeaningAnswer((type) => this.sheets.confirmCact01(sheet, type), askWeaning);
		} catch (error) {
			throw error instanceof MotherCalfSeparationError ? error.refusal : error;
		}
	}
}

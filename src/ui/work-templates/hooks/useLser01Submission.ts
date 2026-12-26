import type {
	Lser01Metadata,
	Lser01SuccessResult,
	WorkTemplateScanRow
} from '@/core/work-templates/domain/entities/TroopSheet';
import { lser01RowKey, toLser01Payload } from '@/core/work-templates/domain/rules/lser01Sheet';
import { scannedSheetRepository } from '@/features/work-templates/scannedSheetRepository';
import { useSheetRepair } from './useSheetRepair';

/** Confirms a supervised LSER-01 load, all or nothing. */
export function useLser01Submission() {
	const { repair, sending, markRowEdited } = useSheetRepair();

	const submit = (metadata: Lser01Metadata, rows: WorkTemplateScanRow[]): Promise<Lser01SuccessResult | null> =>
		sending(() => scannedSheetRepository.confirmLser01(toLser01Payload(metadata, rows)), rows.map(lser01RowKey));

	return { repair, submit, markRowEdited };
}

import { useQueryClient } from '@tanstack/react-query';
import type { TransferOrder } from '@/core/transfer-orders/domain/entities/TransferOrder';
import { ConfirmCact01UseCase } from '@/core/work-templates/application/use-cases/ConfirmCact01UseCase';
import type {
	Cact01Destination,
	Cact01Metadata,
	Cact01Row,
	Cact01SuccessResult
} from '@/core/work-templates/domain/entities/Cact01Sheet';
import { cact01HeaderField, toCact01Payload, withoutOrderCode } from '@/core/work-templates/domain/rules/cact01Sheet';
import { scannedSheetRepository } from '@/features/work-templates/scannedSheetRepository';
import { useSeparationWeaning } from '@/ui/weaning-orders/components/separation/useSeparationWeaning';
import { useSheetRepair } from './useSheetRepair';

const STALE_KEYS = ['caravans', 'batches', 'activities', 'batch-weight-history', 'transfer-orders'];

const confirmSheet = new ConfirmCact01UseCase(scannedSheetRepository);

/** Confirms a supervised CACT-01 load, or obtains its order. Null when it went to the repair screen. */
export function useCact01Submission() {
	const queryClient = useQueryClient();
	const { repair, sending, markRowEdited } = useSheetRepair();
	const askWeaning = useSeparationWeaning();

	const stale = (keys: string[]) => keys.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));

	/** "Confirmar movimiento": moves the animals. */
	const submit = async (
		metadata: Cact01Metadata,
		sourceBatchId: number | null,
		destinations: Cact01Destination[],
		rows: Cact01Row[],
		transferOrderId: number | null
	): Promise<Cact01SuccessResult | null> => {
		const sheet = toCact01Payload(metadata, sourceBatchId, destinations, rows, transferOrderId);
		const result = await sending(
			() => confirmSheet.execute(sheet, askWeaning),
			rows.map(({ id }) => id),
			cact01HeaderField
		);

		if (result) stale(STALE_KEYS);

		return result;
	};

	/**
	 * "Obtener orden de transferencia": the code on paper found no order, and one is generated from
	 * the sheet, checked exactly as confirming it would be, without moving anything.
	 */
	const obtainOrder = async (
		metadata: Cact01Metadata,
		sourceBatchId: number | null,
		destinations: Cact01Destination[],
		rows: Cact01Row[]
	): Promise<TransferOrder | null> => {
		const sheet = withoutOrderCode(toCact01Payload(metadata, sourceBatchId, destinations, rows, null));
		const order = await sending(
			() => scannedSheetRepository.obtainCact01Order(sheet),
			rows.map(({ id }) => id),
			cact01HeaderField
		);

		if (order) stale(['transfer-orders']);

		return order;
	};

	return { repair, submit, obtainOrder, markRowEdited };
}

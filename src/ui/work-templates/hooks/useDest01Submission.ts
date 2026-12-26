import { useQueryClient } from '@tanstack/react-query';
import type { WeaningResult } from '@/core/weaning-orders/domain/entities/WeaningOrder';
import type { WeighingIncidentDeclaration } from '@/core/weighing/domain/entities/WeighingIncident';
import type { Dest01Destinations, Dest01Metadata, Dest01Row } from '@/core/work-templates/domain/entities/Dest01Sheet';
import { dest01HeaderField, toDest01Payload } from '@/core/work-templates/domain/rules/dest01Sheet';
import { scannedSheetRepository } from '@/features/work-templates/scannedSheetRepository';
import { useSheetRepair } from './useSheetRepair';

const STALE_KEYS = ['births-history', 'caravans', 'batches', 'weaning-orders', 'milestone-weighings'];

/** Confirms a supervised DEST-01 load, all or nothing. */
export function useDest01Submission() {
	const queryClient = useQueryClient();
	const { repair, sending, markRowEdited } = useSheetRepair();

	const submit = async (
		metadata: Dest01Metadata,
		where: Dest01Destinations,
		rows: Dest01Row[],
		weighingIncident: WeighingIncidentDeclaration | null
	): Promise<WeaningResult | null> => {
		const result = await sending(
			() => scannedSheetRepository.confirmDest01(toDest01Payload(metadata, where, rows, weighingIncident)),
			rows.map(({ id }) => id),
			dest01HeaderField
		);

		if (result) STALE_KEYS.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));

		return result;
	};

	return { repair, submit, markRowEdited };
}

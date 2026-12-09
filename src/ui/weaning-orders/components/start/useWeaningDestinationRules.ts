import { useSnackbar } from 'notistack';
import type { CategoryOption } from '@/features/categories/categoryLabels';
import type { BirthHistoryRecord } from '@/features/gestation/hooks/useBirthHistory';
import { calfReceivers } from './calfReceivers';
import { batchIdOfRef } from './useCalfDestinationFit';
import type { DestinationChoice } from './useCalfDestinations';
import type { WeaningBatchFit } from './WeaningBatchSelectField';

interface WeaningDestinationRulesInput {
	fitsIn: (batchId: number, calf: BirthHistoryRecord, key: string) => boolean;
	weaningOptionsOf: (calf: BirthHistoryRecord) => CategoryOption[];
	pickedCalves: BirthHistoryRecord[];
	recordsById: Map<number, BirthHistoryRecord>;
	choices: DestinationChoice[];
	assign: (calfIds: number[], ref: string | null) => void;
}

/**
 * What each destination of the weaning start dialog may take, by the category rule of its batch
 * type: the selectors list every batch but disable those that cannot receive the calves, with the
 * reason. The server still checks it when the weaning is registered.
 */
export function useWeaningDestinationRules({
	fitsIn,
	weaningOptionsOf,
	pickedCalves,
	recordsById,
	choices,
	assign
}: WeaningDestinationRulesInput) {
	const { enqueueSnackbar } = useSnackbar();
	const receivers = calfReceivers(fitsIn, weaningOptionsOf);

	/** All the picked calves to one batch: it must take every one; among several, at least one. */
	const fitOf = (batchId: number, toOne: boolean): WeaningBatchFit =>
		toOne
			? { refusal: receivers.refusalOfAll(batchId, pickedCalves), note: null }
			: receivers.shareOf(batchId, pickedCalves);

	/** Why a row's batch cannot take that calf; a batch still to create takes any. */
	const refusalOf = (calf: BirthHistoryRecord, ref: string): string | null => {
		const batchId = batchIdOfRef(ref);

		return batchId == null || receivers.receives(batchId, calf) ? null : 'No recibe esta cría';
	};

	/** One batch to many calves at once: those it does not take keep what they had, and it says so. */
	const assignCalves = (ids: number[], ref: string | null) => {
		const refused = ref
			? ids.filter((id) => {
					const calf = recordsById.get(id);

					return calf ? refusalOf(calf, ref) !== null : false;
				})
			: [];
		assign(
			ids.filter((id) => !refused.includes(id)),
			ref
		);

		if (refused.length > 0) {
			const label = choices.find((c) => c.ref === ref)?.label ?? 'El lote';
			const many = refused.length > 1;
			enqueueSnackbar(
				`«${label}» no recibe ${many ? `${refused.length} de las crías: quedaron` : '1 de las crías: quedó'} sin asignar a ese lote.`,
				{ variant: 'warning' }
			);
		}
	};

	return { fitOf, refusalOf, assignCalves };
}

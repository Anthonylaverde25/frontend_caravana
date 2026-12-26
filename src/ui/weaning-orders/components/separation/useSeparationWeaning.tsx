import { useCallback } from 'react';
import { useFuseDialogContext } from '@fuse/core/FuseDialog/contexts/FuseDialogContext/useFuseDialogContext';
import type { AskWeaning } from '@/core/transfer-orders/application/withWeaningAnswer';
import type { WeaningType } from '@/core/weaning-orders/domain/entities/WeaningType';
import SeparationWeaningDialogContent from './SeparationWeaningDialogContent';

const DIALOG_ID = 'mother-calf-separation';

/**
 * The question of a movement that parts mothers from their calves: the kind of weaning. Null when
 * the user cancels. `withWeaningAnswer` decides when to ask it and sends the movement again.
 */
export function useSeparationWeaning(): AskWeaning {
	const { openDialog, closeDialog } = useFuseDialogContext();

	return useCallback(
		(message) =>
			new Promise((resolve) => {
				const finish = (type: WeaningType | null) => {
					closeDialog(DIALOG_ID);
					resolve(type);
				};

				openDialog({
					id: DIALOG_ID,
					content: () => (
						<SeparationWeaningDialogContent
							message={message}
							onConfirm={finish}
							onCancel={() => finish(null)}
						/>
					)
				});
			}),
		[openDialog, closeDialog]
	);
}

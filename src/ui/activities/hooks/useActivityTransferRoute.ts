import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { useSnackbar } from 'notistack';
import type { Activity } from '@/core/activities/domain/entities/Activity';
import { stageUi } from '../components/production-sheet/stageUi';
import type { TransferSourceBatch } from '../components/activity-transfer/ActivityTransferSourceCard';

export const TRANSFER_BATCH_PARAM = 'transferBatch';
/** `register`: the movement already happened (its day, its chute data). Absent: an order or a move now. */
export const TRANSFER_MODE_PARAM = 'transferMode';

export type TransferSheetMode = 'order' | 'register';

/** The link that opens the sheet of a batch, from anywhere. */
export const transferSheetUrl = (batchId: number, mode: TransferSheetMode = 'order'): string =>
	`/herd?tab=production&${TRANSFER_BATCH_PARAM}=${batchId}${mode === 'register' ? `&${TRANSFER_MODE_PARAM}=register` : ''}`;

/** Marks the history entry the sheet pushed, so closing goes back instead of leaving one behind. */
const OPENED_FROM_SHEET = 'activityTransferFromSheet';

/**
 * "Transferir entre actividades" lives in the URL (`?tab=production&transferBatch=123`): a reload
 * reopens the same batch, a link opens it from anywhere, and Back closes it. An id that is not a
 * batch of the active company is dropped with a notice.
 */
export function useActivityTransferRoute(activities: Activity[] | undefined, isLoading: boolean) {
	const [searchParams, setSearchParams] = useSearchParams();
	const location = useLocation();
	const navigate = useNavigate();
	const { enqueueSnackbar } = useSnackbar();
	const raw = searchParams.get(TRANSFER_BATCH_PARAM);
	const batchId = raw && /^\d+$/.test(raw) ? Number(raw) : null;
	const mode: TransferSheetMode = searchParams.get(TRANSFER_MODE_PARAM) === 'register' ? 'register' : 'order';

	const batch = useMemo<TransferSourceBatch | null>(() => {
		if (batchId === null || !activities) return null;

		for (const activity of activities) {
			const found = activity.batches.find((b) => b.id === batchId);

			if (found) {
				return {
					...found,
					activityId: activity.id,
					activityName: activity.name,
					activityColor: stageUi(activity.code).color
				};
			}
		}

		return null;
	}, [batchId, activities]);

	const withoutParam = () => {
		const next = new URLSearchParams(searchParams);
		next.delete(TRANSFER_BATCH_PARAM);
		next.delete(TRANSFER_MODE_PARAM);
		return next;
	};

	// A link to a batch that is not here (another company, deleted, mistyped) opens nothing.
	useEffect(() => {
		if (raw === null || isLoading || !activities || batch) return;

		enqueueSnackbar('El lote del enlace no existe en esta empresa.', { variant: 'warning' });
		setSearchParams(withoutParam(), { replace: true });
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [raw, isLoading, activities, batch]);

	const open = (id: number, nextMode: TransferSheetMode = 'order') => {
		const next = new URLSearchParams(searchParams);
		next.set(TRANSFER_BATCH_PARAM, String(id));

		if (nextMode === 'register') next.set(TRANSFER_MODE_PARAM, 'register');
		else next.delete(TRANSFER_MODE_PARAM);

		setSearchParams(next, { state: { [OPENED_FROM_SHEET]: true } });
	};

	const close = () => {
		if ((location.state as Record<string, unknown> | null)?.[OPENED_FROM_SHEET]) {
			navigate(-1);
			return;
		}

		setSearchParams(withoutParam(), { replace: true });
	};

	return { batch, mode, open, close };
}

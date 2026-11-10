import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { useSnackbar } from 'notistack';
import type { Activity } from '@/core/activities/domain/entities/Activity';
import { stageUi } from '../components/production-sheet/stageUi';
import type { TransferSourceBatch } from '../components/activity-transfer/ActivityTransferSourceCard';

export const TRANSFER_BATCH_PARAM = 'transferBatch';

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
		return next;
	};

	// A link to a batch that is not here (another company, deleted, mistyped) opens nothing.
	useEffect(() => {
		if (raw === null || isLoading || !activities || batch) return;

		enqueueSnackbar('El lote del enlace no existe en esta empresa.', { variant: 'warning' });
		setSearchParams(withoutParam(), { replace: true });
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [raw, isLoading, activities, batch]);

	const open = (id: number) => {
		const next = new URLSearchParams(searchParams);
		next.set(TRANSFER_BATCH_PARAM, String(id));
		setSearchParams(next, { state: { [OPENED_FROM_SHEET]: true } });
	};

	const close = () => {
		if ((location.state as Record<string, unknown> | null)?.[OPENED_FROM_SHEET]) {
			navigate(-1);
			return;
		}

		setSearchParams(withoutParam(), { replace: true });
	};

	return { batch, open, close };
}

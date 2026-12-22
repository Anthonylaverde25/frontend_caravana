import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { BatchAlert } from '@/core/batches/domain/entities/BatchOverview';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import SanitaryExposureAlertDialog from '@/ui/gestation/components/sanitary-exposure/SanitaryExposureAlertDialog';
import { orderLink } from '../utils/herdFormat';

/**
 * What each alert of a batch opens: the document that explains it, or the window where it is
 * resolved. `dialog` is rendered once by whoever lists the alerts.
 */
export function useBatchAlertAction() {
	const navigate = useNavigate();
	const canPass = useCan()(Permission.HERD_TRANSFERS_WRITE);
	// A sanitary exposure is not an order: it opens its own dialog in place.
	const [exposureAlertId, setExposureAlertId] = useState<number | null>(null);

	const actionOf = ({ link }: BatchAlert): { label: string; onClick: () => void } | null => {
		if (!link) return null;

		if (link.kind === 'sanitary_exposure_alert') {
			return {
				label: link.code ?? 'Ver',
				onClick: () => setExposureAlertId(link.id)
			};
		}

		if (link.kind === 'breeding_step') {
			return canPass
				? {
						label: 'Pasar a Cría',
						onClick: () => navigate(`/herd/batches/${link.id}?action=breeding`)
					}
				: null;
		}

		const target = orderLink(link.kind, link.id);
		return target ? { label: link.code ?? 'Ver', onClick: () => navigate(target) } : null;
	};

	const dialog = (
		<SanitaryExposureAlertDialog
			alertId={exposureAlertId}
			onClose={() => setExposureAlertId(null)}
		/>
	);

	return { actionOf, dialog };
}

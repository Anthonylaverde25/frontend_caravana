import { Navigate, useParams, useSearchParams } from 'react-router';
import { TRANSFER_BATCH_PARAM } from '../../hooks/useActivityTransferRoute';

/**
 * The old transfer page (`/activities/batches/:batchId/transfer`) is gone: a transfer is built on
 * the production sheet's "Transferir entre actividades", and an order that already exists is worked
 * from its drawer. Old links and bookmarks land on the one that replaces them.
 */
export default function LegacyTransferRedirect() {
	const { batchId } = useParams();
	const [searchParams] = useSearchParams();
	const orderId = searchParams.get('orderId');

	if (orderId && /^\d+$/.test(orderId)) {
		return (
			<Navigate
				to={`/transfer-orders?orderId=${orderId}`}
				replace
			/>
		);
	}

	if (batchId && /^\d+$/.test(batchId)) {
		return (
			<Navigate
				to={`/herd?tab=production&${TRANSFER_BATCH_PARAM}=${batchId}`}
				replace
			/>
		);
	}

	return (
		<Navigate
			to="/herd?tab=production"
			replace
		/>
	);
}

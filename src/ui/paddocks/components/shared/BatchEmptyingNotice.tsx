import { Alert, Stack } from '@mui/material';
import { usePaddockForecast } from '@/features/paddocks/hooks/usePaddockForecast';

interface BatchEmptyingNoticeProps {
	/** The animals about to leave their batch. */
	caravanIds: number[];
	/** The batches about to receive them (a batch that also receives is never "left empty"). */
	destinationBatchIds?: number[];
}

/**
 * "Novillos queda vacío y deja Este." in a confirmation, and the pregnant females that go to a batch
 * in service: informative, it never stops anything (P7).
 */
export default function BatchEmptyingNotice({ caravanIds, destinationBatchIds = [] }: BatchEmptyingNoticeProps) {
	const { data } = usePaddockForecast(caravanIds, destinationBatchIds);
	if (!data || data.notices.length === 0) return null;

	return (
		<Stack spacing={1}>
			{data.notices.map((n) => (
				<Alert key={n.batchId} severity="info" sx={{ fontSize: 'support', py: 0.5 }}>
					{n.message}
				</Alert>
			))}
		</Stack>
	);
}

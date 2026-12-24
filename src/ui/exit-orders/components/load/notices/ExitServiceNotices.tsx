import { Alert, Stack } from '@mui/material';
import { useExitServiceForecast } from '@/features/exit-orders/hooks/useExitServiceForecast';

interface ExitServiceNoticesProps {
	/** The animals that leave with this load. */
	caravanIds: number[];
	exitDate: string;
}

/**
 * What the sale does to the services its animals are in: bulls that leave a service or a plan,
 * females sold before their tacto, an order left without females. Informative: it never stops the
 * sale, the user decides with it in sight.
 */
export default function ExitServiceNotices({ caravanIds, exitDate }: ExitServiceNoticesProps) {
	const { data: notices = [] } = useExitServiceForecast(caravanIds, exitDate);
	if (caravanIds.length === 0 || notices.length === 0) return null;

	return (
		<Stack spacing={1}>
			{notices.map((notice) => (
				<Alert
					key={notice.message}
					severity={notice.severity}
					sx={{ fontSize: 'support', py: 0.5, borderRadius: '6px' }}
				>
					{notice.message}
				</Alert>
			))}
		</Stack>
	);
}

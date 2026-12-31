import { Alert } from '@mui/material';
import { pregnantWithBulls } from '@/core/service-orders/domain/rules/servicePlace';
import type { PlaceReading } from '@/core/service-orders/domain/entities/ServicePlace';

/** Pregnant females already in the place the bulls arrive to: they take no part, and the user should know. */
export default function PregnantWithBullsNotice({ reading }: { reading: PlaceReading | null }) {
	return pregnantWithBulls(reading).map((line) => (
		<Alert
			key={line}
			severity="warning"
			sx={{ fontSize: 'support', py: 0.5 }}
		>
			{line}
		</Alert>
	));
}

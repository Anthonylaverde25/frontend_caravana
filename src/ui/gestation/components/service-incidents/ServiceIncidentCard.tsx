import { Alert, Chip, Stack, Typography } from '@mui/material';
import type { ServiceIncident } from '@/features/gestation/hooks/useServiceIncidents';
import ServiceIncidentActions from './ServiceIncidentActions';

interface ServiceIncidentCardProps {
	incident: ServiceIncident;
	/** Listed only (e.g. the assistant): no actions. */
	readOnly?: boolean;
	currentOrderId?: number | null;
}

/** An incident of a service: what happened, how it was settled, and its buttons while it is open. */
export default function ServiceIncidentCard({
	incident,
	readOnly = false,
	currentOrderId = null
}: ServiceIncidentCardProps) {
	const isOpen = incident.status === 'OPEN';

	return (
		<Alert
			severity={isOpen ? 'warning' : 'success'}
			sx={{ fontSize: '0.78rem', '& .MuiAlert-message': { width: '100%' } }}
		>
			<Stack
				direction="row"
				spacing={1}
				alignItems="center"
				sx={{ mb: 0.5 }}
			>
				<Typography
					variant="caption"
					sx={{ fontWeight: 800 }}
				>
					{incident.type_label}
				</Typography>
				<Chip
					label={incident.status_label}
					size="small"
					sx={{ height: 18, fontSize: '0.62rem' }}
				/>
			</Stack>
			<Typography
				variant="caption"
				sx={{ display: 'block' }}
			>
				{incident.detail}
			</Typography>
			{incident.resolution && (
				<Typography
					variant="caption"
					sx={{ display: 'block', mt: 0.5, fontStyle: 'italic' }}
				>
					Resolución: {incident.resolution}
				</Typography>
			)}
			{!readOnly && isOpen && (
				<ServiceIncidentActions
					incident={incident}
					currentOrderId={currentOrderId}
				/>
			)}
		</Alert>
	);
}

import { Stack, Typography } from '@mui/material';
import type { ServiceIncident } from '@/features/gestation/hooks/useServiceIncidents';
import ServiceIncidentCard from '../service-incidents/ServiceIncidentCard';

interface ServiceOrderIncidentsPanelProps {
  orderId: number;
  incidents: ServiceIncident[];
  /** Shown outside the service screens (e.g. the assistant): the incidents are listed, not resolved. */
  readOnly?: boolean;
}

/**
 * Non-blocking facts of the order (a batch that joined the bulls, unfit females exposed, a female
 * found pregnant after being moved out as empty). Each open one offers its own actions; a resolved
 * one is never reopened.
 */
export default function ServiceOrderIncidentsPanel({ orderId, incidents, readOnly = false }: ServiceOrderIncidentsPanelProps) {
  if (incidents.length === 0) return null;

  return (
    <Stack spacing={1}>
      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Novedades</Typography>
      {incidents.map((incident) => (
        <ServiceIncidentCard key={incident.id} incident={incident} readOnly={readOnly} currentOrderId={orderId} />
      ))}
    </Stack>
  );
}

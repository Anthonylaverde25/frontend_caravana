import React from 'react';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import StatusTag from '@/components/status-tag/StatusTag';
import type { EntryOrderIncident } from '@/features/entry-orders/types';
import { formatDateTime } from '../entryOrderFormat';

interface EntryOrderIncidentListProps {
  incidents: EntryOrderIncident[];
  onResolve: (incident: EntryOrderIncident) => void;
}

/**
 * What the order has to settle with the provider. Independent of the status: a completed order
 * can still have one open.
 */
export const EntryOrderIncidentList: React.FC<EntryOrderIncidentListProps> = ({ incidents, onResolve }) => {
  if (incidents.length === 0) return null;

  return (
    <Box>
      <Typography variant="overline" sx={{ fontWeight: 600, color: 'text.secondary' }}>
        Novedades
      </Typography>
      <Stack spacing={1} sx={{ mt: 0.5 }}>
        {incidents.map((incident) => {
          const isOpen = incident.status === 'OPEN';

          return (
            <Paper
              key={incident.id}
              elevation={0}
              sx={{ p: 1.5, border: 1, borderColor: isOpen ? 'tone.attention.main' : 'divider', borderRadius: '6px', bgcolor: isOpen ? 'tone.attention.soft' : undefined }}
            >
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.25 }}>
                    <Typography sx={{ fontWeight: 600, fontSize: 'data' }}>{incident.type_label}</Typography>
                    <StatusTag tone={isOpen ? 'attention' : 'neutral'}>{incident.status_label}</StatusTag>
                  </Stack>
                  <Typography variant="body2">{incident.detail}</Typography>
                  {isOpen && incident.no_longer_differs && (
                    <Typography variant="caption" sx={{ display: 'block', mt: 0.5, fontWeight: 600, color: 'tone.attention.main' }}>
                      Una corrección posterior cambió esta diferencia: estas cifras ya no valen. Resolvela con lo que se acordó con el proveedor.
                    </Typography>
                  )}
                  {incident.resolution && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                      Resuelta{incident.resolved_by?.name ? ` por ${incident.resolved_by.name}` : ''}
                      {incident.resolved_at ? ` el ${formatDateTime(incident.resolved_at)}` : ''}: {incident.resolution}
                    </Typography>
                  )}
                </Box>
                {isOpen && (
                  <Button size="small" variant="outlined" onClick={() => onResolve(incident)} sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', flexShrink: 0 }}>
                    Resolver
                  </Button>
                )}
              </Box>
            </Paper>
          );
        })}
      </Stack>
    </Box>
  );
};

export default EntryOrderIncidentList;

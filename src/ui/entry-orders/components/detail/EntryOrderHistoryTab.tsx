import { Box, Typography } from '@mui/material';
import type { EntryOrderHistoryEntry } from '@/features/entry-orders/types';
import { EntryOrderHistoryTimeline } from './EntryOrderHistoryTimeline';

export interface EntryOrderHistoryTabProps {
  history: EntryOrderHistoryEntry[];
}

/** History tab panel for the entry-order detail drawer, showing events newest first. */
export function EntryOrderHistoryTab({ history }: EntryOrderHistoryTabProps) {
  return (
    <Box role="tabpanel" aria-label="Historial" sx={{ px: 2.5, py: 2 }}>
      {history.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          Sin movimientos registrados.
        </Typography>
      ) : (
        <EntryOrderHistoryTimeline history={history} showTitle={false} newestFirst />
      )}
    </Box>
  );
}

export default EntryOrderHistoryTab;

import React, { useState } from 'react';
import { Box, Button, Chip, Paper, Stack, TextField, Typography, alpha, useTheme } from '@mui/material';
import { useReviewEntryOrderDeviation } from '@/features/entry-orders/hooks/useEntryOrderMutations';
import { type EntryOrderDeviation, entryOrderErrorMessage } from '@/features/entry-orders/types';
import { formatDateTime } from '../entryOrderFormat';

interface EntryOrderDeviationListProps {
  orderId: number;
  deviations: EntryOrderDeviation[];
}

const MAX_CARAVANS = 6;

/**
 * What the order did differently from its plan: caravans that entered another batch, or the plan
 * changed after the purchase. Internal — the planner reviews it ("Revisar", with an optional note);
 * the seller is not involved, unlike the incidents.
 */
export const EntryOrderDeviationList: React.FC<EntryOrderDeviationListProps> = ({ orderId, deviations }) => {
  const theme = useTheme();
  const review = useReviewEntryOrderDeviation();
  const [reviewing, setReviewing] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const accent = theme.palette.mode === 'dark' ? '#fbbf24' : '#a16207';

  if (deviations.length === 0) return null;

  const submit = (deviation: EntryOrderDeviation) =>
    review.mutate(
      { id: orderId, deviationId: deviation.id, note: note.trim() || null },
      {
        onSuccess: () => {
          setReviewing(null);
          setNote('');
        }
      }
    );

  return (
    <Box>
      <Typography variant="overline" sx={{ fontWeight: 800, color: 'text.secondary' }}>
        Desvíos del plan
      </Typography>
      <Stack spacing={1} sx={{ mt: 0.5 }}>
        {deviations.map((deviation) => {
          const isOpen = deviation.reviewed_at == null;
          const caravans = deviation.caravans.slice(0, MAX_CARAVANS).join(', ') + (deviation.caravans.length > MAX_CARAVANS ? ` y ${deviation.caravans.length - MAX_CARAVANS} más` : '');

          return (
            <Paper
              key={deviation.id}
              elevation={0}
              sx={{ p: 1.5, border: 1, borderColor: isOpen ? alpha(accent, 0.4) : 'divider', borderRadius: '6px', bgcolor: isOpen ? alpha(accent, 0.05) : undefined }}
            >
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.25 }}>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
                      {deviation.kind_label}
                      {deviation.head_count > 0 ? ` · ${deviation.head_count} cab.` : ''}
                    </Typography>
                    <Chip
                      size="small"
                      label={isOpen ? 'Por revisar' : 'Revisado'}
                      sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700, color: isOpen ? accent : 'text.secondary', bgcolor: isOpen ? alpha(accent, 0.12) : 'action.hover' }}
                    />
                  </Stack>
                  <Typography variant="body2">
                    <Box component="span" sx={{ color: 'text.secondary' }}>Planificado: </Box>
                    {deviation.planned ?? '—'}
                  </Typography>
                  <Typography variant="body2">
                    <Box component="span" sx={{ color: 'text.secondary' }}>{deviation.kind === 'PLAN' ? 'Ahora: ' : 'Entraron a: '}</Box>
                    <strong>{deviation.actual ?? '—'}</strong>
                  </Typography>
                  {caravans && (
                    <Typography variant="caption" color="text.secondary" component="div" sx={{ fontFamily: 'monospace' }}>
                      {caravans}
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.25 }}>
                    {deviation.reason ? `Motivo: ${deviation.reason}` : 'Sin motivo'}
                    {deviation.dte_number ? ` · DTE ${deviation.dte_number}` : ''}
                    {deviation.recorded_by?.name ? ` · ${deviation.recorded_by.name}` : ''}
                    {deviation.created_at ? ` · ${formatDateTime(deviation.created_at)}` : ''}
                  </Typography>
                  {!isOpen && (
                    <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.25 }}>
                      Revisado{deviation.reviewed_by?.name ? ` por ${deviation.reviewed_by.name}` : ''}
                      {deviation.reviewed_at ? ` el ${formatDateTime(deviation.reviewed_at)}` : ''}
                      {deviation.review_note ? `: ${deviation.review_note}` : ''}
                    </Typography>
                  )}
                  {reviewing === deviation.id && (
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
                      <TextField
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Nota (opcional)"
                        size="small"
                        variant="filled"
                        hiddenLabel
                        fullWidth
                        autoFocus
                        inputProps={{ maxLength: 500 }}
                        error={review.isError}
                        helperText={review.isError ? entryOrderErrorMessage(review.error, 'No se pudo marcar como revisado') : undefined}
                        sx={{ '& .MuiFilledInput-root': { bgcolor: 'action.hover', fontSize: '0.82rem' } }}
                      />
                      <Button size="small" onClick={() => setReviewing(null)} sx={{ textTransform: 'none', fontWeight: 600 }}>
                        Cancelar
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        disableElevation
                        disabled={review.isPending}
                        onClick={() => submit(deviation)}
                        sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '6px', whiteSpace: 'nowrap' }}
                      >
                        Marcar revisado
                      </Button>
                    </Stack>
                  )}
                </Box>
                {isOpen && reviewing !== deviation.id && (
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => {
                      setReviewing(deviation.id);
                      setNote('');
                      review.reset();
                    }}
                    sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '6px', flexShrink: 0 }}
                  >
                    Revisar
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

export default EntryOrderDeviationList;

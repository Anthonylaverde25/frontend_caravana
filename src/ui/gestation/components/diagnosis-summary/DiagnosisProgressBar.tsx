import { Box, LinearProgress, Stack, Typography } from '@mui/material';
import type { DiagnosisBatchSummary, ServiceOrderDiagnosisSummary } from '@/features/gestation/hooks/useServiceOrders';
import { notDiagnosedTexts, ratedEmpty, ratedPregnant, unplannedExposureText } from '../../utils/unplannedExposure';

interface DiagnosisProgressBarProps {
  summary: ServiceOrderDiagnosisSummary;
  /** The rate is final once the order is closed; partial before. */
  isClosed?: boolean;
  finalRate?: number | null;
  byBatch?: DiagnosisBatchSummary[];
}

/**
 * How far the diagnosis of an order is: scanned over total, the rate (pregnant over pregnant +
 * final empty) and what stays out of it. A provisional empty was scanned, so it counts as progress;
 * it is shown apart and stays out of the rate until it is final.
 */
export default function DiagnosisProgressBar({ summary, isClosed = false, finalRate = null, byBatch = [] }: DiagnosisProgressBarProps) {
  const scanned = summary.evaluated + summary.provisional_empty;
  const progress = summary.total > 0 ? Math.round((scanned / summary.total) * 100) : 0;
  const rate = isClosed ? finalRate : summary.partial_rate;
  const elsewhere = byBatch.reduce((total, batch) => total + batch.in_other_order, 0);
  const excluded = [
    ...notDiagnosedTexts(summary.not_diagnosed, elsewhere),
    summary.exited > 0 && `${summary.exited} salidas`,
    summary.provisional_empty > 0 && `${summary.provisional_empty} vacía(s) provisoria(s)`,
  ].filter(Boolean);
  // Counted as empty (in the rate) but scanned too early: a re-check is suggested.
  const toConfirm = summary.empty_to_confirm ?? 0;
  const unplanned = unplannedExposureText(summary.unplanned);

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 0.5 }}>
        <Typography variant="overline" sx={{ color: 'text.secondary' }}>
          Diagnóstico de gestación
        </Typography>
        <Typography sx={{ fontSize: 'support', fontWeight: 600 }}>
          {scanned}/{summary.total} tactados
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={progress}
        sx={{
          height: 6,
          borderRadius: 3,
          bgcolor: 'divider',
          '& .MuiLinearProgress-bar': { borderRadius: 3, bgcolor: summary.pending === 0 ? 'tone.done.main' : 'tone.progress.main' },
        }}
      />
      <Typography variant="caption" sx={{ display: 'block', mt: 0.75, color: 'text.secondary' }}>
        {ratedPregnant(summary)} preñadas · {ratedEmpty(summary)} vacías
        {rate !== null && rate !== undefined && ` · preñez ${isClosed ? 'final' : 'parcial'} ${rate.toFixed(1)}%`}
        {summary.unchecked > 0 && ` · faltan ${summary.unchecked}`}
        {!isClosed && toConfirm > 0 && ` · ${toConfirm} vacía(s) a confirmar`}
      </Typography>
      {unplanned && (
        <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
          {unplanned}
        </Typography>
      )}
      {excluded.length > 0 && (
        <Typography variant="caption" sx={{ display: 'block', color: 'text.disabled' }}>
          Fuera de la tasa: {excluded.join(', ')}
        </Typography>
      )}
    </Box>
  );
}

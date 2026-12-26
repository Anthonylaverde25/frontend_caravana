import type { ReactNode } from 'react';
import { Alert, Box, Paper, Stack, Typography } from '@mui/material';
import type { Lser01SuccessResult } from '@/core/work-templates/domain/entities/TroopSheet';

const WARNING_TITLES: Record<string, string> = {
  IN_BATCH_NOT_LISTED: 'No figuraban en la planilla y quedaron igualmente en servicio',
  BREEDING_EXCLUDED_EXPOSED: 'Excluidas de reproducción que siguen en el lote: quedaron expuestas',
  BATCH_MISMATCH: 'Anotadas bajo otro lote de la orden: entraron con el lote en que están',
};

/** The planned order the LSER-01 sheet started, with what it left to look at, grouped by kind. */
export default function Lser01SuccessSummary({ result }: { result: Lser01SuccessResult }) {
  const byCode = new Map<string, Lser01SuccessResult['warnings']>();
  result.warnings.forEach((w) => byCode.set(w.code, [...(byCode.get(w.code) ?? []), w]));

  const row = (label: string, value: ReactNode, mono = false) => (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: mono ? 'monospace' : undefined, textAlign: 'right' }}>{value}</Typography>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Alert severity="success" sx={{ borderRadius: '6px' }}>
        Se inició la orden <strong>{result.service_order_code}</strong> sobre <strong>{result.batch_names.join(' + ')}</strong> con{' '}
        <strong>{result.females_count}</strong> vientre(s) expuesto(s). Los vientres no se movieron.
      </Alert>
      {[...byCode.entries()].map(([code, warnings]) => (
        <Alert key={code} severity={code === 'START_NOTICE' ? 'info' : 'warning'} sx={{ borderRadius: '6px' }}>
          {code === 'START_NOTICE' ? (
            warnings.map((w) => <div key={w.message}>{w.message}</div>)
          ) : (
            <>
              {WARNING_TITLES[code] ?? code}: <strong>{warnings.map((w) => w.caravana).join(', ')}</strong>
            </>
          )}
        </Alert>
      ))}
      <Paper variant="outlined" sx={{ p: 2, borderRadius: '6px' }}>
        <Stack spacing={1.2}>
          {row('Orden de servicio:', result.service_order_code, true)}
          {row('Lotes en servicio:', result.batch_names.join(' + '))}
          {row('Vientres expuestos:', result.females_count)}
        </Stack>
      </Paper>
    </Box>
  );
}

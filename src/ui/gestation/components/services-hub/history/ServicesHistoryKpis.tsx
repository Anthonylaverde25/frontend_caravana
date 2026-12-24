import { useMemo } from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import { type ServiceOrder, orderBatchLabel } from '@/features/gestation/hooks/useServiceOrders';
import { weightedPregnancyRate } from '@/ui/gestation/utils/weightedPregnancyRate';

interface ServicesHistoryKpisProps {
  /** Orders of the history only: diagnosed, rejected or cancelled. */
  orders: ServiceOrder[];
}

interface Kpi {
  title: string;
  value: string;
  caption: string;
}

/**
 * Results of the closed orders. The pregnancy rate is weighted over all of them (pregnant over
 * pregnant + empty), never an average of each order's rate. Females nobody chose for a service are
 * told in the caption, out of the rate.
 */
export default function ServicesHistoryKpis({ orders }: ServicesHistoryKpisProps) {
  const kpis = useMemo<Kpi[]>(() => {
    const diagnosed = orders.filter((o) => o.status === 'SUCCESS');
    const rejected = orders.filter((o) => o.status === 'REJECTED').length;
    const { pregnant, diagnosed: diagnosedFemales, rate } = weightedPregnancyRate(orders);
    const unplanned = diagnosed.reduce((sum, o) => sum + (o.diagnosis_summary?.unplanned?.total ?? 0), 0);
    const best = diagnosed
      .filter((o) => o.final_pregnancy_rate !== null && o.final_pregnancy_rate !== undefined)
      .sort((a, b) => (b.final_pregnancy_rate ?? 0) - (a.final_pregnancy_rate ?? 0))[0];

    return [
      {
        title: 'Órdenes cerradas',
        value: String(diagnosed.length),
        caption: `con su diagnóstico · ${rejected} rechazada${rejected === 1 ? '' : 's'}`,
      },
      {
        title: 'Preñez final ponderada',
        value: rate !== null ? `${rate.toFixed(1)}%` : '—',
        caption: `${pregnant} de ${diagnosedFemales} diagnosticadas${unplanned > 0 ? ` · ${unplanned} sin planificar, aparte` : ''}`,
      },
      {
        title: 'Mejor orden',
        value: best ? `${best.final_pregnancy_rate!.toFixed(1)}%` : '—',
        caption: best ? `${best.code} · ${orderBatchLabel(best)}` : 'sin órdenes diagnosticadas',
      },
    ];
  }, [orders]);

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, 1fr)' }, gap: 2, mb: 3 }}>
      {kpis.map((kpi) => (
        <Paper key={kpi.title} elevation={0} sx={{ p: 2, borderRadius: '8px', border: 1, borderColor: 'divider', minHeight: 88 }}>
          <Typography sx={{ color: 'text.secondary', fontWeight: 500, fontSize: 'support' }}>
            {kpi.title}
          </Typography>
          <Stack direction="row" alignItems="baseline" spacing={1} sx={{ mt: 0.5 }}>
            <Typography variant="h4" component="span">
              {kpi.value}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {kpi.caption}
            </Typography>
          </Stack>
        </Paper>
      ))}
    </Box>
  );
}

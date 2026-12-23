import { type ReactNode, useState } from 'react';
import { Box, Paper, Stack, Tab, Tabs, Typography } from '@mui/material';
import type { WeightedPregnancyRate } from '../../utils/weightedPregnancyRate';
import { CalvingCalendarChart, PregnancyStageChart, PregnancyStatusChart } from './GestationCharts';
import type { CalvingCalendarData, CalvingMonth, GestationStats } from './gestationDashboardMetrics';

interface ChartBoxProps {
  title: string;
  subtitle: string;
  isDark: boolean;
  /** Shown instead of the chart: ECharts draws equal slices when every value is zero. */
  emptyText?: string | null;
  children: ReactNode;
}

function ChartBox({ title, subtitle, isDark, emptyText = null, children }: ChartBoxProps) {
  return (
    <Box
      sx={{
        p: 1,
        border: 1,
        borderColor: 'divider',
        borderRadius: '4px',
        bgcolor: isDark ? 'background.default' : '#fafafa'
      }}
    >
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5, textAlign: 'center' }}>
        {title}
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', textAlign: 'center', mb: 1 }}>
        {subtitle}
      </Typography>
      <Box sx={{ height: 220 }}>
        {emptyText === null ? (
          children
        ) : (
          <Stack sx={{ height: '100%', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center' }}>
              {emptyText}
            </Typography>
          </Stack>
        )}
      </Box>
    </Box>
  );
}

interface GestationAnalysisPanelProps {
  stats: GestationStats;
  pregnancy: WeightedPregnancyRate;
  pregnancyCaption: string;
  calvingMonths: CalvingMonth[];
  calvingCalendar: CalvingCalendarData;
  isDark: boolean;
}

/** Charts of the reproductive board: rate and stage, or the projected calvings. */
export default function GestationAnalysisPanel({
  stats,
  pregnancy,
  pregnancyCaption,
  calvingMonths,
  calvingCalendar,
  isDark
}: GestationAnalysisPanelProps) {
  const [activeTab, setActiveTab] = useState(0);
  const { headCount, bodyCount, tailCount } = stats;

  return (
    <Paper
      elevation={0}
      sx={{ p: { xs: 1.5, sm: 2.5 }, border: 1, borderColor: 'divider', borderRadius: '4px', bgcolor: 'background.paper' }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}
      >
        <Tabs
          value={activeTab}
          onChange={(_e, value) => setActiveTab(value)}
          sx={{
            minHeight: 0,
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.85rem',
              py: 1.5,
              minHeight: 0
            }
          }}
        >
          <Tab label="Distribución y Estadio" />
          <Tab label="Proyección de Nacimientos" />
        </Tabs>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: { xs: 'none', sm: 'block' } }}>
          Estadísticas de Preñez
        </Typography>
      </Stack>

      {activeTab === 0 && (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr' }, gap: 2 }}>
          <ChartBox
            title="Tasa de Preñez"
            subtitle="Preñadas vs Vacías"
            isDark={isDark}
            emptyText={pregnancy.rate === null ? pregnancyCaption : null}
          >
            <PregnancyStatusChart pregnant={pregnancy.pregnant} empty={pregnancy.empty} />
          </ChartBox>
          <ChartBox
            title="Distribución por Estadio"
            subtitle="Cabeza / Cuerpo / Cola"
            isDark={isDark}
            emptyText={headCount + bodyCount + tailCount === 0 ? 'Sin datos de estadio' : null}
          >
            <PregnancyStageChart headCount={headCount} bodyCount={bodyCount} tailCount={tailCount} />
          </ChartBox>
        </Box>
      )}

      {activeTab === 1 && (
        <ChartBox
          title="Calendario Estimado de Partos"
          subtitle="Nacimientos proyectados por mes y estadio (siguientes 5 meses)"
          isDark={isDark}
        >
          <CalvingCalendarChart next5Months={calvingMonths} calvingCalendarData={calvingCalendar} />
        </ChartBox>
      )}
    </Paper>
  );
}

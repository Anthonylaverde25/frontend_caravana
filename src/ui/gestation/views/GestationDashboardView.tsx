import { Box, Button, CircularProgress, Stack, Typography, useTheme } from '@mui/material';
import { useNavigate } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from 'src/components/ViewLayout';
import GestationActiveGroupedList from '../components/dashboard/GestationActiveGroupedList';
import GestationAlertsPanel from '../components/dashboard/GestationAlertsPanel';
import GestationAnalysisPanel from '../components/dashboard/GestationAnalysisPanel';
import GestationFilterBar from '../components/dashboard/GestationFilterBar';
import GestationKpiRow from '../components/dashboard/GestationKpiRow';
import GestationQuickActions from '../components/dashboard/GestationQuickActions';
import { useGestationDashboard } from '../components/dashboard/useGestationDashboard';
import { useGestationFilters } from '../components/dashboard/useGestationFilters';

interface GestationDashboardViewProps {
  embedded?: boolean;
}

/** Reproductive board: a thin shell over the data hook, the filters and the panels. */
export function GestationDashboardView({ embedded = false }: GestationDashboardViewProps) {
  const isDark = useTheme().palette.mode === 'dark';
  const navigate = useNavigate();
  const board = useGestationDashboard();
  const { filterBar, toggleFilterBar, filteredAnimals, groupedAnimals } = useGestationFilters(board.gestatingCaravans);
  const { stats, pregnancy, pregnancyCaption } = board;

  if (board.isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: embedded ? 400 : '100vh',
          gap: 2
        }}
      >
        <CircularProgress />
        <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 600 }}>
          Cargando datos gestacionales...
        </Typography>
      </Box>
    );
  }

  const actionButtons = (
    <Stack direction="row" spacing={1.5} useFlexGap flexWrap="wrap" alignItems="center">
      <Button
        variant="outlined"
        size={embedded ? 'small' : 'medium'}
        startIcon={<FuseSvgIcon size={18}>heroicons-outline:clipboard-document-list</FuseSvgIcon>}
        onClick={() => navigate('/gestation/services/conventional')}
        sx={{ textTransform: 'none', fontWeight: 700 }}
      >
        Servicios
      </Button>
      <Button
        variant="outlined"
        size={embedded ? 'small' : 'medium'}
        startIcon={<FuseSvgIcon size={18}>heroicons-outline:funnel</FuseSvgIcon>}
        onClick={toggleFilterBar}
        sx={{ textTransform: 'none', fontWeight: 700 }}
      >
        {filterBar.filterBarExpanded ? 'Ocultar Filtros' : 'Mostrar Filtros'}
      </Button>
    </Stack>
  );

  const mainContent = (
    <Stack spacing={3}>
      {embedded && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mb: 0.5 }}>{actionButtons}</Box>
      )}
      <GestationFilterBar {...filterBar} isDark={isDark} />
      <GestationKpiRow stats={stats} pregnancy={pregnancy} pregnancyCaption={pregnancyCaption} />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '8fr 4fr' }, gap: 3 }}>
        <Stack spacing={3}>
          <GestationAnalysisPanel
            stats={stats}
            pregnancy={pregnancy}
            pregnancyCaption={pregnancyCaption}
            calvingMonths={board.calvingMonths}
            calvingCalendar={board.calvingCalendar}
            isDark={isDark}
          />
          <GestationActiveGroupedList
            groupedAnimals={groupedAnimals}
            filteredAnimals={filteredAnimals}
            gestatingCaravans={board.gestatingCaravans}
            isDark={isDark}
            navigate={navigate}
          />
        </Stack>

        <Stack spacing={3}>
          <GestationAlertsPanel stats={stats} isDark={isDark} />
          <GestationQuickActions canSeeServices={board.canSeeServices} canSeeTransfers={board.canSeeTransfers} />
        </Stack>
      </Box>
    </Stack>
  );

  if (embedded) {
    return <Box sx={{ width: '100%' }}>{mainContent}</Box>;
  }

  return (
    <ViewLayout
      title="Panel de Control Gestacional"
      subtitle="Monitoreo de preñez, distribución de parición y alertas reproductivas."
      actions={actionButtons}
    >
      {mainContent}
    </ViewLayout>
  );
}

export default GestationDashboardView;

import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { GestationStats } from './gestationDashboardMetrics';
import GestationSidePanel from './GestationSidePanel';

interface AlertItemProps {
  title: string;
  icon: string;
  accent: string;
  titleColor: string;
  background: string;
  children: ReactNode;
}

function AlertItem({ title, icon, accent, titleColor, background, children }: AlertItemProps) {
  return (
    <Box
      sx={{
        p: 1.5,
        border: 1,
        borderColor: 'divider',
        borderLeft: `4px solid ${accent}`,
        borderRadius: '2px',
        bgcolor: background
      }}
    >
      <Typography
        variant="subtitle2"
        sx={{ fontWeight: 700, fontSize: '0.78rem', color: titleColor, display: 'flex', alignItems: 'center' }}
      >
        <FuseSvgIcon size={16} sx={{ mr: 0.5 }}>
          {icon}
        </FuseSvgIcon>
        {title}
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5, lineHeight: 1.4 }}>
        {children}
      </Typography>
    </Box>
  );
}

interface GestationAlertsPanelProps {
  stats: GestationStats;
  isDark: boolean;
}

/** Notices the recorded data supports: nothing here is a fixed text with a made-up figure. */
export default function GestationAlertsPanel({ stats, isDark }: GestationAlertsPanelProps) {
  const { upcomingTransferCount, pregnantHeifersCount } = stats;

  return (
    <GestationSidePanel
      title="Notificaciones Operativas"
      icon="heroicons-outline:shield-exclamation"
      iconColor="error.main"
      spacing={2.5}
    >
      <AlertItem
        title="Traslado Requerido (Manejo)"
        icon="heroicons-outline:truck"
        accent="#0a6ed1"
        titleColor="#0a6ed1"
        background={isDark ? 'background.default' : '#f8fafc'}
      >
        {upcomingTransferCount > 0 ? (
          <>
            <strong>{upcomingTransferCount} vientres</strong> en categoría <strong>Cabeza</strong> estimadas para parto en
            los próximos 15 días. Trasladar al potrero de maternidad.
          </>
        ) : (
          <>No hay traslados críticos de vientres en estadio Cabeza programados para los próximos 15 días.</>
        )}
      </AlertItem>

      {pregnantHeifersCount > 0 && (
        <AlertItem
          title="Vacunación de Vaquillonas Preñadas"
          icon="heroicons-outline:beaker"
          accent="#f59e0b"
          titleColor="#b45309"
          background={isDark ? 'background.default' : '#fffbeb'}
        >
          <strong>
            {pregnantHeifersCount} {pregnantHeifersCount === 1 ? 'vaquillona preñada' : 'vaquillonas preñadas'}
          </strong>
          . Consulte con su veterinario si corresponde vacunar contra la Diarrea Neonatal del Ternero (DNT): el sistema no
          registra vacunaciones.
        </AlertItem>
      )}
    </GestationSidePanel>
  );
}

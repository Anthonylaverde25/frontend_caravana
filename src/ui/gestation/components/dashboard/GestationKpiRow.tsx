import { Box, Paper, Stack, Typography } from '@mui/material';
import type { WeightedPregnancyRate } from '../../utils/weightedPregnancyRate';
import type { GestationStats } from './gestationDashboardMetrics';

interface KpiTileProps {
  title: string;
  value: string | number;
  caption: string;
  /** Top stripe. */
  accent: string;
  valueColor: string;
  note?: string;
  noteColor?: string;
  noteWeight?: number;
  /** The tile has no figure yet: its text is drawn smaller than a number. */
  isPending?: boolean;
}

function KpiTile({
  title,
  value,
  caption,
  accent,
  valueColor,
  note,
  noteColor = 'text.secondary',
  noteWeight = 600,
  isPending = false
}: KpiTileProps) {
  return (
    <Paper
      elevation={0}
      sx={{
        position: 'relative',
        p: { xs: 1.5, sm: 2 },
        border: 1,
        borderColor: 'divider',
        borderRadius: '4px',
        bgcolor: 'background.paper',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: 110,
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          bgcolor: accent,
          borderTopLeftRadius: '4px',
          borderTopRightRadius: '4px'
        }
      }}
    >
      <Box>
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            fontWeight: 600,
            fontSize: 'min',
          }}
        >
          {title}
        </Typography>
        <Stack direction="row" alignItems="baseline" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1 }}>
          <Typography variant={isPending ? 'h5' : 'h4'} sx={{ fontWeight: 600, color: valueColor }}>
            {value}
          </Typography>
          {note && (
            <Typography variant="caption" sx={{ color: noteColor, fontWeight: noteWeight }}>
              {note}
            </Typography>
          )}
        </Stack>
      </Box>
      <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 'min' }}>
        {caption}
      </Typography>
    </Paper>
  );
}

interface GestationKpiRowProps {
  stats: GestationStats;
  pregnancy: WeightedPregnancyRate;
  pregnancyCaption: string;
}

/** Headline figures of the reproductive board. */
export default function GestationKpiRow({ stats, pregnancy, pregnancyCaption }: GestationKpiRowProps) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: '1fr 1fr', md: 'repeat(4, 1fr)' },
        gap: { xs: 1, sm: 3 }
      }}
    >
      <KpiTile
        title="Tasa de Preñez"
        value={pregnancy.rate !== null ? `${pregnancy.rate.toFixed(1)}%` : '—'}
        caption={pregnancyCaption}
        accent="primary.main"
        valueColor="text.primary"
      />
      <KpiTile
        title="Cabeza de Parición"
        value={stats.headRate}
        note="Estadio Temprano"
        caption={`${stats.headCount} vientres confirmados`}
        accent="tone.done.main"
        valueColor="tone.done.main"
      />
      <KpiTile
        title="Merma Tacto-Parto"
        value="Pendiente"
        caption="Todavía no se calcula en este tablero"
        accent="tone.danger.main"
        valueColor="text.secondary"
        isPending
      />
      <KpiTile
        title="Partos Próximos (30d)"
        value={stats.upcomingBirths30d}
        note="Crítico"
        noteColor="tone.attention.main"
        noteWeight={700}
        caption="Mover a potrero de maternidad"
        accent="tone.attention.main"
        valueColor="tone.attention.main"
      />
    </Box>
  );
}

import { Box, ButtonBase, Typography } from '@mui/material';
import { StatusDot } from '@/components/status-tag/StatusTag';
import type { StatusTone } from '@/configs/theme/statusTones';
import { STAGE_LABELS, STAGE_TONES, type QueueStage } from '../../../utils/servicesQueue';
import type { QueueFilters, StageTile } from './useServicesQueue';

interface ServicesPhaseStripProps {
  allTile: StageTile;
  tiles: Record<QueueStage, StageTile>;
  selected: QueueFilters['stage'];
  /** A click filters by that phase; a click on the selected one clears it. */
  onSelect: (stage: QueueFilters['stage']) => void;
}

/**
 * The phases of an order in the order the work happens. Each tile counts its orders and is also
 * the phase filter, so the queue has a single place that says "how many" and "show me these".
 */
export default function ServicesPhaseStrip({ allTile, tiles, selected, onSelect }: ServicesPhaseStripProps) {
  const stageKeys = Object.keys(tiles) as QueueStage[];
  const items: { key: QueueFilters['stage']; label: string; tile: StageTile; tone: StatusTone | null }[] = [
    { key: 'ALL', label: 'Todas', tile: allTile, tone: null },
    ...stageKeys.map((stage) => ({ key: stage, label: STAGE_LABELS[stage], tile: tiles[stage], tone: STAGE_TONES[stage] })),
  ];

  return (
    <Box
      component="nav"
      aria-label="Fases de la orden"
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(2, minmax(0, 1fr))',
          sm: 'repeat(3, minmax(0, 1fr))',
          lg: `repeat(${items.length}, minmax(0, 1fr))`,
        },
        border: 1,
        borderColor: 'divider',
        borderRadius: '8px',
        overflow: 'hidden',
        bgcolor: 'background.paper',
      }}
    >
      {items.map(({ key, label, tile, tone }) => {
        const isSelected = selected === key;
        return (
          <ButtonBase
            key={key}
            aria-pressed={isSelected}
            onClick={() => onSelect(isSelected || key === 'ALL' ? 'ALL' : key)}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              justifyContent: 'flex-start',
              gap: 0.5,
              px: 2,
              py: 1.5,
              borderStyle: 'solid',
              borderWidth: 0,
              borderRightWidth: 1,
              borderBottomWidth: { xs: 1, lg: 0 },
              borderColor: 'divider',
              textAlign: 'left',
              bgcolor: isSelected ? 'primary.soft' : 'transparent',
              boxShadow: (theme) => (isSelected ? `inset 0 -2px 0 ${theme.vars.palette.primary.main}` : 'none'),
              '&:hover': { bgcolor: isSelected ? 'primary.soft' : 'action.hover' },
              '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: -2 },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              {tone && <StatusDot tone={tone} />}
              <Typography sx={{ fontSize: 'support', fontWeight: 500, color: isSelected ? 'primary.main' : 'text.secondary' }}>
                {label}
              </Typography>
            </Box>
            <Typography variant="h4" component="span" sx={{ color: tile.count === 0 ? 'text.disabled' : 'text.primary' }}>
              {tile.count}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>{tile.caption}</Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
}

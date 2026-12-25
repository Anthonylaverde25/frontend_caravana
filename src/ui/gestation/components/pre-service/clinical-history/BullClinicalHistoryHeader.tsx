import React from 'react';
import {
  Paper,
  Box,
  Stack,
  Typography,
  Chip,
  Button,
  useTheme,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { ClinicalCaravanInfo } from '@/core/pre-service/domain/BullClinicalHistory';

interface BullClinicalHistoryHeaderProps {
  caravan: ClinicalCaravanInfo;
  computedStatus: 'APT' | 'UNFIT' | 'IN_TREATMENT' | 'PENDING_EVALUATION';
  onEvaluateInManga?: () => void;
}

export const BullClinicalHistoryHeader: React.FC<BullClinicalHistoryHeaderProps> = ({
  caravan,
  computedStatus,
  onEvaluateInManga,
}) => {
  const theme = useTheme();

  const getStatusBadge = () => {
    switch (computedStatus) {
      case 'APT':
        return {
          label: 'Apto reproductor',
          bgcolor: theme.palette.tone.done.soft,
          color: theme.palette.tone.done.main,
          border: `1px solid ${theme.palette.tone.done.main}`,
          icon: 'heroicons-outline:check-badge',
        };
      case 'IN_TREATMENT':
        return {
          label: 'En tratamiento clínico',
          bgcolor: theme.palette.tone.attention.soft,
          color: theme.palette.tone.attention.main,
          border: `1px solid ${theme.palette.tone.attention.main}`,
          icon: 'heroicons-outline:exclamation-triangle',
        };
      case 'UNFIT':
        return {
          label: 'Rechazo / no apto',
          bgcolor: theme.palette.tone.danger.soft,
          color: theme.palette.tone.danger.main,
          border: `1px solid ${theme.palette.tone.danger.main}`,
          icon: 'heroicons-outline:x-circle',
        };
      case 'PENDING_EVALUATION':
      default:
        return {
          label: 'Pendiente de evaluación / lab',
          bgcolor: theme.palette.action.hover,
          color: theme.palette.text.secondary,
          border: `1px solid ${theme.palette.divider}`,
          icon: 'heroicons-outline:clock',
        };
    }
  };

  const badge = getStatusBadge();

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 3 },
        borderRadius: '8px',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
      }}
    >
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }}
        spacing={2.5}
      >
        {/* Left: Avatar / Tag Icon + Identity */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: '8px',
              bgcolor: 'primary.soft',
              color: 'primary.main',
              border: '1.5px solid',
              borderColor: 'divider',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <FuseSvgIcon size={30}>heroicons-outline:identification</FuseSvgIcon>
          </Box>

          <Box>
            <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap">
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 600,
                  fontVariantNumeric: 'tabular-nums',
                  letterSpacing: '0.5px',
                  color: 'text.primary',
                  fontSize: { xs: 'title', sm: 'figure' },
                }}
              >
                {caravan.identification}
              </Typography>

              <Chip
                label={badge.label}
                icon={<FuseSvgIcon size={16}>{badge.icon}</FuseSvgIcon>}
                sx={{
                  fontWeight: 600,
                  fontSize: 'min',
                  height: 26,
                  bgcolor: badge.bgcolor,
                  color: badge.color,
                  border: badge.border,
                  '& .MuiChip-icon': { color: badge.color },
                }}
              />
            </Stack>

            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
                mt: 0.5,
                fontSize: 'support',
              }}
            >
              {caravan.category} • {caravan.breed} {caravan.color} • {caravan.batch_name} ({caravan.farm_name})
              {caravan.current_weight ? ` • Peso: ${Number(caravan.current_weight).toFixed(0)} kg` : ''}
              {caravan.teeth ? ` • Dentición: ${caravan.teeth} dientes` : ''}
            </Typography>
          </Box>
        </Box>

        {/* Right: Quick Action Buttons */}
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ width: { xs: '100%', md: 'auto' } }}>
          {onEvaluateInManga && (
            <Button
              variant="contained"
              color="primary"
              onClick={onEvaluateInManga}
              startIcon={<FuseSvgIcon size={18}>heroicons-outline:pencil-square</FuseSvgIcon>}
              sx={{
                width: { xs: '100%', md: 'auto' },
                fontWeight: 600,
                fontSize: 'support',
                textTransform: 'none',
                borderRadius: '6px',
                height: 38,
                bgcolor: 'primary.main',
                '&:hover': { bgcolor: 'primary.dark' },
              }}
            >
              Evaluar en Manga
            </Button>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
};

export default BullClinicalHistoryHeader;

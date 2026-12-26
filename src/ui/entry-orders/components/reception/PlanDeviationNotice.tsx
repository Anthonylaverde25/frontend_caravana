import React from 'react';
import { Box, Button, Chip, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { DEVIATION_REASONS, type DestinationScope } from '@/core/entry-orders/domain/rules/planDeviation';
import type { ReceptionDestination } from './useReceptionDestination';

interface PlanDeviationNoticeProps {
  destination: ReceptionDestination;
  /** Caravans loaded that go elsewhere than the plan says. */
  deviatedCount?: number;
}

/**
 * Said as soon as the reception sends animals elsewhere than the order planned: what the plan
 * said and what is being done, whether it is for this reception only (the default) or from now
 * on, and why (optional, one click). Never a block: registering records the deviation to review.
 */
export const PlanDeviationNotice: React.FC<PlanDeviationNoticeProps> = ({ destination, deviatedCount = 0 }) => {
  const { planDiffers } = destination;

  if (!destination.hasPlan || (!planDiffers && deviatedCount === 0)) return null;

  const reason = destination.reason;

  return (
    <Box
      sx={{
        mt: 1.5,
        p: 1.25,
        borderRadius: '6px',
        border: 1,
        borderColor: (theme) => alpha(theme.palette.warning.main, 0.5),
        bgcolor: (theme) => alpha(theme.palette.warning.main, 0.08)
      }}
    >
      <Stack direction="row" alignItems="center" spacing={0.75}>
        <FuseSvgIcon size={16} sx={{ color: 'warning.main', flexShrink: 0 }}>
          heroicons-outline:exclamation-triangle
        </FuseSvgIcon>
        <Typography sx={{ fontWeight: 600, fontSize: 'support', flex: 1 }}>Distinto a lo planificado</Typography>
        <Button size="small" onClick={destination.restorePlan} sx={{ textTransform: 'none', fontWeight: 600, py: 0, minWidth: 0 }}>
          Volver al plan
        </Button>
      </Stack>

      <Typography variant="caption" component="div" sx={{ mt: 0.5, lineHeight: 1.35 }}>
        <Box component="span" sx={{ color: 'text.secondary' }}>Planificado: </Box>
        {destination.plannedLabel}
      </Typography>
      {planDiffers ? (
        <Typography variant="caption" component="div" sx={{ lineHeight: 1.35 }}>
          <Box component="span" sx={{ color: 'text.secondary' }}>Ahora: </Box>
          <strong>{destination.currentLabel}</strong>
        </Typography>
      ) : (
        <Typography variant="caption" component="div" sx={{ lineHeight: 1.35 }}>
          <strong>
            {deviatedCount} {deviatedCount === 1 ? 'caravana va' : 'caravanas van'} a otro lote
          </strong>
        </Typography>
      )}

      {planDiffers && (
        <ToggleButtonGroup
          exclusive
          fullWidth
          size="small"
          value={destination.scope}
          onChange={(_, next: DestinationScope | null) => next && destination.setScope(next)}
          aria-label="Alcance del cambio de destino"
          sx={{
            mt: 1,
            '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600, py: 0.3, fontSize: 'min' },
            '& .MuiToggleButton-root:not(.Mui-selected)': { bgcolor: 'background.paper' }
          }}
        >
          <ToggleButton value="ONCE">Sólo esta recepción</ToggleButton>
          <ToggleButton value="FORWARD">También lo que llegue</ToggleButton>
        </ToggleButtonGroup>
      )}

      <Stack direction="row" flexWrap="wrap" useFlexGap spacing={0.5} sx={{ mt: 1 }}>
        {DEVIATION_REASONS.map((option) => (
          <Chip
            key={option}
            label={option}
            size="small"
            clickable
            color={reason === option ? 'primary' : 'default'}
            variant={reason === option ? 'filled' : 'outlined'}
            onClick={() => destination.setReason(reason === option ? '' : option)}
            sx={{ fontSize: 'min', height: 22, bgcolor: reason === option ? undefined : 'background.paper' }}
          />
        ))}
      </Stack>
      <TextField
        value={reason}
        onChange={(e) => destination.setReason(e.target.value)}
        placeholder="Motivo (opcional)"
        size="small"
        fullWidth
        variant="filled"
        hiddenLabel
        inputProps={{ maxLength: 255, 'aria-label': 'Motivo del cambio de destino' }}
        sx={{ mt: 0.75, '& .MuiFilledInput-root': { bgcolor: 'background.paper', fontSize: 'support' } }}
      />
      <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.75, lineHeight: 1.3 }}>
        {planDiffers && destination.scope === 'FORWARD'
          ? 'Al registrar, pasa a ser el destino de la orden. '
          : 'La orden conserva su plan. '}
        Queda registrado como desvío para revisar; no frena la recepción.
      </Typography>
    </Box>
  );
};

export default PlanDeviationNotice;

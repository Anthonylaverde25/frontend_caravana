import React from 'react';
import { Box, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { filledInputProps } from '@/ui/weaning-orders/components/form/formStyles';
import type { DteReception } from './useDteReception';

const heads = (n: number) => `${n} ${n === 1 ? 'cabeza' : 'cabezas'}`;

/**
 * The caravans loaded against what the DTE declares — the head that arrived, never typed again.
 * Complete, or short: the missing head stay in transit (another trip, an animal that did not go
 * through the chute) or are declared as not arriving, with why. More than declared is received,
 * and the incident is told before registering.
 */
export const DteCaravanCount: React.FC<{ reception: DteReception }> = ({ reception }) => {
  const { caravansExpected: declared, caravans, missing, excess } = reception;
  const state = caravans === 0 ? 'EMPTY' : missing > 0 ? 'SHORT' : excess > 0 ? 'OVER' : 'COMPLETE';
  const tone = state === 'COMPLETE' ? 'success.main' : state === 'EMPTY' ? 'text.secondary' : 'warning.main';
  const label = {
    EMPTY: 'Cargá la caravana de cada animal que llegó',
    SHORT: `${missing === 1 ? 'Falta' : 'Faltan'} ${heads(missing)}`,
    OVER: `${heads(excess)} de más`,
    COMPLETE: 'Completo'
  }[state];

  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: '6px', p: 1.5 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline">
        <Typography variant="body2" color="text.secondary">
          El DTE declara
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          {heads(declared)}
        </Typography>
      </Stack>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mt: 0.5 }}>
        <Typography variant="body2" color="text.secondary">
          Cargaste
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          {caravans} {caravans === 1 ? 'caravana' : 'caravanas'}
        </Typography>
      </Stack>
      <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 1, color: tone }}>
        <FuseSvgIcon size={16}>
          {state === 'COMPLETE' ? 'heroicons-outline:check-circle' : state === 'EMPTY' ? 'heroicons-outline:pencil-square' : 'heroicons-outline:exclamation-triangle'}
        </FuseSvgIcon>
        <Typography variant="body2" sx={{ fontWeight: 700, color: 'inherit' }}>
          {label}
        </Typography>
      </Stack>

      {state === 'SHORT' && (
        <Box sx={{ mt: 1.25 }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
            {missing === 1 ? '¿Qué pasa con la que falta?' : `¿Qué pasa con las ${missing} que faltan?`}
          </Typography>
          <ToggleButtonGroup
            exclusive
            fullWidth
            size="small"
            value={reception.missingFate}
            onChange={(_, next: 'TRANSIT' | 'NOT_ARRIVING' | null) => next && reception.setMissingFate(next)}
            sx={{ '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600 } }}
          >
            <ToggleButton value="TRANSIT">{missing === 1 ? 'Sigue en tránsito' : 'Siguen en tránsito'}</ToggleButton>
            <ToggleButton value="NOT_ARRIVING">{missing === 1 ? 'No va a llegar' : 'No van a llegar'}</ToggleButton>
          </ToggleButtonGroup>
          {reception.missingFate === 'TRANSIT' ? (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75, lineHeight: 1.3 }}>
              El DTE queda abierto: {missing === 1 ? 'se recibe' : 'se reciben'} después, en esta misma pantalla.
            </Typography>
          ) : (
            <TextField
              label={missing === 1 ? '¿Por qué no va a llegar?' : '¿Por qué no van a llegar?'}
              placeholder="Ej: murió uno en el viaje"
              variant="filled"
              fullWidth
              size="small"
              value={reception.missingReason}
              onChange={(e) => reception.setMissingReason(e.target.value)}
              InputProps={filledInputProps}
              helperText="Se cierra el DTE con una novedad para el proveedor."
              sx={{ mt: 1 }}
            />
          )}
        </Box>
      )}
      {state === 'OVER' && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75, lineHeight: 1.3 }}>
          Se reciben igual y queda una novedad «Cabezas de más» para el proveedor.
        </Typography>
      )}
    </Box>
  );
};

export default DteCaravanCount;

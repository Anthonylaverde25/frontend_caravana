import React from 'react';
import { Box, LinearProgress, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { filledInputProps } from '@/ui/weaning-orders/components/form/formStyles';
import type { DteReception } from './useDteReception';

const heads = (n: number) => `${n} ${n === 1 ? 'cabeza' : 'cabezas'}`;

type CountState = 'EMPTY' | 'SHORT' | 'OVER' | 'COMPLETE';

const stateOf = ({ caravans, caravansExpected, missing, excess }: DteReception): CountState =>
  caravans === 0 ? 'EMPTY' : missing > 0 || caravans < caravansExpected ? 'SHORT' : excess > 0 || caravans > caravansExpected ? 'OVER' : 'COMPLETE';

const toneOf = (state: CountState) => (state === 'COMPLETE' ? 'success.main' : state === 'EMPTY' ? 'text.secondary' : 'warning.main');

/** "1 de 2", on the step's title: the caravans loaded against the head the DTE still brings. */
export const DteCaravanCountStatus: React.FC<{ reception: DteReception }> = ({ reception }) => {
  const state = stateOf(reception);

  return (
    <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: toneOf(state) }}>
      {state === 'COMPLETE' && <FuseSvgIcon size={16}>heroicons-outline:check-circle</FuseSvgIcon>}
      <Typography sx={{ fontWeight: 800, fontSize: '0.85rem', color: 'inherit' }}>
        {reception.caravans} de {reception.caravansExpected}
      </Typography>
    </Stack>
  );
};

/**
 * The caravans loaded against what the DTE declares — the head that arrived, never typed again.
 * Complete, or short: the missing head stay in transit (another trip, an animal that did not go
 * through the chute) or are declared as not arriving, with why. More than declared is received,
 * and the incident is told before registering. Flat: it lives in a step of the aside's sheet.
 */
export const DteCaravanCount: React.FC<{ reception: DteReception }> = ({ reception }) => {
  const { caravansExpected: declared, caravans, missing, excess, allTagged } = reception;
  const state = stateOf(reception);
  const label = {
    EMPTY: 'Cargá en la grilla la caravana de cada animal que llegó.',
    SHORT: `${missing === 1 ? 'Falta' : 'Faltan'} ${heads(missing)} del DTE`,
    OVER: `${heads(excess)} de más: queda una novedad para el proveedor`,
    COMPLETE: 'Llegó todo lo que declara el DTE'
  }[state];

  return (
    <Box>
      <LinearProgress
        variant="determinate"
        value={declared > 0 ? Math.min(100, (caravans / declared) * 100) : 0}
        color={state === 'COMPLETE' ? 'success' : state === 'EMPTY' ? 'inherit' : 'warning'}
        sx={{ height: 6, borderRadius: 3, bgcolor: 'action.hover', color: 'text.disabled' }}
      />
      <Typography variant="body2" sx={{ mt: 1, fontWeight: state === 'EMPTY' ? 400 : 600, color: toneOf(state), fontSize: '0.82rem' }}>
        {label}
      </Typography>

      {state === 'SHORT' && (
        <Box sx={{ mt: 1.25 }}>
          <ToggleButtonGroup
            exclusive
            fullWidth
            size="small"
            value={reception.missingFate}
            onChange={(_, next: 'TRANSIT' | 'NOT_ARRIVING' | null) => next && reception.setMissingFate(next)}
            aria-label={missing === 1 ? '¿Qué pasa con la que falta?' : `¿Qué pasa con las ${missing} que faltan?`}
            sx={{ '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600 } }}
          >
            <ToggleButton value="TRANSIT">
              {allTagged ? (missing === 1 ? 'Falta cargarla' : 'Falta cargarlas') : missing === 1 ? 'Sigue en tránsito' : 'Siguen en tránsito'}
            </ToggleButton>
            <ToggleButton value="NOT_ARRIVING">
              {allTagged ? (missing === 1 ? 'No bajó' : 'No bajaron') : missing === 1 ? 'No va a llegar' : 'No van a llegar'}
            </ToggleButton>
          </ToggleButtonGroup>
          {reception.missingFate === 'TRANSIT' ? (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
              {allTagged
                ? 'En un registro cada animal que bajó lleva su caravana: cargala en la grilla.'
                : 'El DTE queda abierto para recibirlas después.'}
            </Typography>
          ) : (
            <TextField
              label={allTagged ? (missing === 1 ? '¿Por qué no bajó?' : '¿Por qué no bajaron?') : missing === 1 ? '¿Por qué no va a llegar?' : '¿Por qué no van a llegar?'}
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
    </Box>
  );
};

export default DteCaravanCount;

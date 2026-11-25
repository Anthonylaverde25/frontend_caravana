import React from 'react';
import { Alert, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';

/** The head of the DTE without caravan: still to be loaded, or they did not come off the truck. */
export type MissingCaravansFate = 'LOAD' | 'DID_NOT_COME';

interface MissingCaravansPanelProps {
  /** Head the DTE declares with no caravan loaded. */
  missing: number;
  fate: MissingCaravansFate;
  onFate: (fate: MissingCaravansFate) => void;
  reason: string;
  onReason: (reason: string) => void;
  /** Marked on click: "No bajaron" needs its reason. */
  reasonMissing: boolean;
}

/**
 * "Registrar ingreso" records what already happened: every animal that came off has its caravan,
 * so nothing stays in transit. Head of the DTE without caravan are loaded, or declared as not having
 * come off the truck, with why — an incident to settle with the provider.
 */
export const MissingCaravansPanel: React.FC<MissingCaravansPanelProps> = ({ missing, fate, onFate, reason, onReason, reasonMissing }) => {
  if (missing <= 0) return null;

  const one = missing === 1;
  const showError = reasonMissing && reason.trim().length < 3;

  return (
    <Alert severity="warning" icon={false} sx={{ borderRadius: '6px', '& .MuiAlert-message': { width: '100%' } }}>
      <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
        {one ? 'Falta 1 caravana del DTE.' : `Faltan ${missing} caravanas del DTE.`}
      </Typography>
      <ToggleButtonGroup
        exclusive
        fullWidth
        size="small"
        value={fate}
        onChange={(_, next: MissingCaravansFate | null) => next && onFate(next)}
        sx={{ bgcolor: 'background.paper', '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600 } }}
      >
        <ToggleButton value="LOAD">{one ? 'Falta cargarla' : 'Falta cargarlas'}</ToggleButton>
        <ToggleButton value="DID_NOT_COME">{one ? 'No bajó' : 'No bajaron'}</ToggleButton>
      </ToggleButtonGroup>
      {fate === 'LOAD' ? (
        <Typography variant="caption" sx={{ display: 'block', mt: 0.75 }}>
          En un registro cada animal que bajó lleva su caravana: cargala en la grilla.
        </Typography>
      ) : (
        <TextField
          size="small"
          fullWidth
          label={one ? '¿Por qué no bajó?' : '¿Por qué no bajaron?'}
          placeholder="Ej: murió uno en el viaje"
          value={reason}
          onChange={(e) => onReason(e.target.value)}
          error={showError}
          helperText={showError ? 'Indicá por qué no bajaron.' : 'Queda una novedad para revisar con el proveedor.'}
          sx={{ mt: 1, bgcolor: 'background.paper' }}
        />
      )}
    </Alert>
  );
};

export default MissingCaravansPanel;

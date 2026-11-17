import React from 'react';
import { Alert, Checkbox, FormControlLabel, TextField, Typography } from '@mui/material';

interface IncompleteEntryAlertProps {
  /** What is short, already worded: head waiting for another DTE or still in transit. */
  message: string;
  closeNow: boolean;
  onCloseNow: (value: boolean) => void;
  reason: string;
  onReason: (value: string) => void;
  /** Marked on click: closing now needs a reason. */
  reasonMissing: boolean;
}

/**
 * Fewer head than bought or declared: the order stays waiting for the rest, unless the user says
 * nothing else will come and closes it incomplete, with the reason.
 */
export const IncompleteEntryAlert: React.FC<IncompleteEntryAlertProps> = ({ message, closeNow, onCloseNow, reason, onReason, reasonMissing }) => {
  const showError = reasonMissing && reason.trim().length < 3;

  return (
    <Alert severity="warning" sx={{ borderRadius: '6px' }}>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {message}
      </Typography>
      <FormControlLabel
        control={<Checkbox size="small" checked={closeNow} onChange={(e) => onCloseNow(e.target.checked)} />}
        label={<Typography variant="body2">No llegará nada más: cerrarla incompleta ahora</Typography>}
      />
      {closeNow && (
        <TextField
          size="small"
          fullWidth
          label="Motivo"
          value={reason}
          onChange={(e) => onReason(e.target.value)}
          placeholder="Ej: murió un animal en el viaje"
          error={showError}
          helperText={showError ? 'Indicá por qué no llegará nada más.' : undefined}
          sx={{ mt: 1, bgcolor: 'background.paper' }}
        />
      )}
    </Alert>
  );
};

export default IncompleteEntryAlert;

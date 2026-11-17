import React, { useState } from 'react';
import { Alert, Button, Stack, TextField } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { DteDraft } from './useDteDraft';

interface DteEntryFormProps {
  draft: DteDraft;
  /** Head bought still waiting for their document. */
  pending: number;
  /** "Registrar ingreso": the animals already arrived, so it asks the day they entered. */
  withArrival?: boolean;
  /** The number can be left blank: the DTE is recommended, not required. */
  optional?: boolean;
  /** One field under the other, for a narrow side column. */
  stacked?: boolean;
}

const filledSx = { '& .MuiFilledInput-root': { bgcolor: 'action.hover', borderRadius: '6px' } } as const;
const linkSx = { textTransform: 'none', fontWeight: 600, fontSize: '0.75rem', minWidth: 0, px: 1, py: 0.25 } as const;

/**
 * The DTE being loaded: its number, date and the head it declares, counted against what the order
 * still expects. Shared by "Cargar DTE" and by the confirmation of "Registrar ingreso". More head
 * than expected is not an error: it is warned before confirming and recorded as an incident to
 * settle with the provider.
 */
export const DteEntryForm: React.FC<DteEntryFormProps> = ({ draft, pending, withArrival = false, optional = false, stacked = false }) => {
  const [showObservations, setShowObservations] = useState(draft.observations !== '');
  const today = new Date().toISOString().slice(0, 10);
  const headerError = (field: string) => draft.headerErrors.find((e) => e.field === field)?.message;
  const over = draft.heads - pending;
  const otherErrors = draft.headerErrors.filter((e) => !['dte_number', 'dte_date', 'head_count', 'entered_at', 'received_at'].includes(e.field));
  // Without a number there is no document, so no date of it: shown empty until the number is typed.
  const hasDocument = !optional || draft.dteNumber.trim() !== '';
  // The animals cannot arrive before their DTE was issued.
  const latestDteDate = withArrival && draft.enteredAt < today ? draft.enteredAt : today;

  const changeDteNumber = (value: string) => {
    if (draft.dteNumber.trim() === '' && value.trim() !== '' && draft.dteDate > latestDteDate) {
      draft.setDteDate(latestDteDate);
    }
    draft.setDteNumber(value.toUpperCase());
  };

  const changeEnteredAt = (value: string) => {
    if (hasDocument && value !== '' && draft.dteDate > value) {
      draft.setDteDate(value);
    }
    draft.setEnteredAt(value);
  };

  return (
    <Stack spacing={2.5}>
      <Stack direction={stacked ? 'column' : { xs: 'column', sm: 'row' }} spacing={stacked ? 1.5 : 2}>
        <TextField
          label="N° de DTE"
          required={!optional}
          fullWidth
          variant="filled"
          value={draft.dteNumber}
          onChange={(e) => changeDteNumber(e.target.value)}
          error={!!headerError('dte_number')}
          helperText={headerError('dte_number')}
          InputProps={{ disableUnderline: true }}
          inputProps={{ style: { fontFamily: 'monospace', fontWeight: 700 } }}
          sx={filledSx}
        />
        <TextField
          label="Fecha del DTE"
          type="date"
          required={!optional}
          fullWidth
          variant="filled"
          disabled={!hasDocument}
          value={hasDocument ? draft.dteDate : ''}
          onChange={(e) => draft.setDteDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
          InputProps={{ disableUnderline: true }}
          inputProps={{ max: latestDteDate }}
          error={!!headerError('dte_date')}
          helperText={headerError('dte_date') ?? (hasDocument ? undefined : 'Se completa con el N° de DTE')}
          sx={filledSx}
        />
        <TextField
          label={optional ? 'Cabezas' : 'Cabezas del DTE'}
          type="number"
          required
          fullWidth
          variant="filled"
          value={draft.headCount}
          onChange={(e) => draft.setHeadCount(e.target.value)}
          InputProps={{ disableUnderline: true }}
          inputProps={{ min: 1 }}
          error={!!headerError('head_count')}
          helperText={headerError('head_count') ?? `${pending} ${pending === 1 ? 'cabeza espera' : 'cabezas esperan'} DTE`}
          sx={filledSx}
        />
        {withArrival && (
          <TextField
            label="Fecha de ingreso"
            type="date"
            required
            fullWidth
            variant="filled"
            value={draft.enteredAt}
            onChange={(e) => changeEnteredAt(e.target.value)}
            InputLabelProps={{ shrink: true }}
            InputProps={{ disableUnderline: true }}
            inputProps={{ max: today }}
            error={!!headerError('entered_at') || !!headerError('received_at')}
            helperText={headerError('entered_at') ?? headerError('received_at')}
            sx={filledSx}
          />
        )}
      </Stack>

      {over > 0 && (
        <Alert severity="warning" sx={{ borderRadius: '6px', py: 0 }}>
          {draft.dteNumber.trim() ? 'Este DTE declara' : 'Se declaran'} {over} {over === 1 ? 'cabeza más' : 'cabezas más'} que las compradas; se registrará una novedad para revisar con el
          proveedor. La carga no se bloquea.
        </Alert>
      )}
      {otherErrors.map((e) => (
        <Alert key={e.code} severity="error" sx={{ borderRadius: '6px', py: 0 }}>
          {e.message}
        </Alert>
      ))}

      {showObservations ? (
        <TextField
          label="Observaciones del DTE"
          variant="filled"
          multiline
          minRows={2}
          fullWidth
          autoFocus
          value={draft.observations}
          onChange={(e) => draft.setObservations(e.target.value)}
          InputProps={{ disableUnderline: true }}
          sx={filledSx}
        />
      ) : (
        <Button
          size="small"
          onClick={() => setShowObservations(true)}
          startIcon={<FuseSvgIcon size={15}>heroicons-outline:plus</FuseSvgIcon>}
          sx={{ ...linkSx, alignSelf: 'flex-start', color: 'text.secondary' }}
        >
          Agregar observaciones
        </Button>
      )}
    </Stack>
  );
};

export default DteEntryForm;

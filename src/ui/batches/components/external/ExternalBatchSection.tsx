import React, { useEffect, useState } from 'react';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';
import { useNextEntryOrderNumber } from '@/features/entry-orders/hooks/useEntryOrders';
import { ExternalBatchForm, filledSx } from './externalFormParts';

interface ExternalBatchSectionProps {
  form: ExternalBatchForm;
  open: boolean;
  /** The number an existing draft already has; a new order previews the next one. */
  orderNumber?: number;
  /** The code of an existing draft, which names the transit batch when nothing else does. */
  orderCode?: string;
}

const linkSx = { p: 0, minWidth: 0, verticalAlign: 'baseline', textTransform: 'none', fontWeight: 600, fontSize: 'inherit' } as const;

/**
 * The transit batch in one line of the destination: where what is left without a destination
 * goes, and its name — composed from the auction ("338-11"), written, or, when neither, the
 * order's code («Tránsito EN-…», given by the reception that needs the batch). "Cambiar nombre"
 * opens the field. It only shows when some animals may be left without an own batch.
 */
export const ExternalBatchSection: React.FC<ExternalBatchSectionProps> = ({ form, open, orderNumber, orderCode }) => {
  const { watch, setValue, register, formState } = form;
  const { errors } = formState;
  const auction = (watch('auction_number') ?? '').trim();
  const mode = watch('batch_name_mode');
  const written = (watch('batch_name') ?? '').trim();
  const needsBatch = watch('needs_transit_batch');
  const { data: nextNumber } = useNextEntryOrderNumber(open && orderNumber == null);
  const number = orderNumber ?? nextNumber;
  const [editing, setEditing] = useState(false);

  // Without an auction there is nothing to compose the name from: the user writes it.
  useEffect(() => {
    if (auction === '' && mode === 'AUTO') setValue('batch_name_mode', 'CUSTOM');
  }, [auction, mode, setValue]);

  useEffect(() => {
    if (auction !== '' && mode === 'CUSTOM' && written === '') setValue('batch_name_mode', 'AUTO');
    // Only when the auction appears: a name already typed is the user's decision.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auction]);

  useEffect(() => {
    if (errors.batch_name) setEditing(true);
  }, [errors.batch_name]);

  if (!needsBatch) return null;

  const name =
    mode === 'AUTO' && auction !== ''
      ? `${auction}-${number ?? '…'}`
      : written !== ''
        ? written
        : `Tránsito ${orderCode ?? 'EN-…'}`;

  const rename = () => {
    setValue('batch_name_mode', 'CUSTOM', { shouldValidate: formState.isSubmitted });
    setEditing(true);
  };

  return (
    <Stack spacing={1.25}>
      <Typography variant="body2" sx={{ fontSize: '0.8rem', lineHeight: 1.5 }}>
        Lo que quede sin destino entra al lote de tránsito <strong>«{name}»</strong>
        {mode === 'AUTO' && auction !== '' ? ' (subasta y N° de orden)' : ''}.{' '}
        {!editing && (
          <Button variant="text" onClick={rename} sx={linkSx}>
            Cambiar nombre
          </Button>
        )}
      </Typography>

      {editing && (
        <Box>
          <TextField
            {...register('batch_name')}
            label="Nombre del lote de tránsito (opcional)"
            variant="filled"
            fullWidth
            autoFocus
            InputLabelProps={{ shrink: written !== '' || undefined }}
            error={!!errors.batch_name}
            helperText={errors.batch_name?.message ?? 'Vacío: se nombra con el código de la orden.'}
            sx={filledSx}
          />
          {auction !== '' && (
            <Button
              variant="text"
              size="small"
              onClick={() => {
                setValue('batch_name', '');
                setValue('batch_name_mode', 'AUTO');
                setEditing(false);
              }}
              sx={{ ...linkSx, mt: 0.5, fontSize: '0.75rem' }}
            >
              Usar el de la subasta ({auction}-{number ?? '…'})
            </Button>
          )}
        </Box>
      )}
    </Stack>
  );
};

export default ExternalBatchSection;

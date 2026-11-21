import React, { useEffect } from 'react';
import { Box, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useNextEntryOrderNumber } from '@/features/entry-orders/hooks/useEntryOrders';
import { ExternalBatchForm, ExternalFormSection, filledSx } from './externalFormParts';

interface ExternalBatchSectionProps {
  form: ExternalBatchForm;
  open: boolean;
  /** The number an existing draft already has; a new order previews the next one. */
  orderNumber?: number;
}

const toggleSx = { px: 1.5, py: 0.25, textTransform: 'none', fontWeight: 600, fontSize: '0.75rem' } as const;

/**
 * The transit batch, a compact block inside the destination: it only exists when some animals may
 * be left without an own batch. Its name is composed from the auction ("Automático") or written,
 * and may stay empty: the reception that needs the batch names it after the order.
 */
export const ExternalBatchSection: React.FC<ExternalBatchSectionProps> = ({ form, open, orderNumber }) => {
  const { watch, setValue, register, formState } = form;
  const { errors } = formState;
  const auction = (watch('auction_number') ?? '').trim();
  const mode = watch('batch_name_mode');
  const needsBatch = watch('needs_transit_batch');
  const { data: nextNumber } = useNextEntryOrderNumber(open && orderNumber == null);
  const number = orderNumber ?? nextNumber;

  // Without an auction there is nothing to compose the name from: the user writes it.
  useEffect(() => {
    if (auction === '' && mode === 'AUTO') setValue('batch_name_mode', 'CUSTOM');
  }, [auction, mode, setValue]);

  useEffect(() => {
    if (auction !== '' && mode === 'CUSTOM' && (watch('batch_name') ?? '') === '') setValue('batch_name_mode', 'AUTO');
    // Only when the auction appears: a name already typed is the user's decision.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auction]);

  // The transit batch only exists when some animals are left to assign later.
  if (!needsBatch) return null;

  const preview = auction !== '' ? `${auction}-${number ?? '…'}` : '';

  const modeToggle = (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={mode}
      onChange={(_, next: 'AUTO' | 'CUSTOM' | null) => next && setValue('batch_name_mode', next, { shouldValidate: true })}
      aria-label="Cómo se nombra el lote"
    >
      <ToggleButton value="AUTO" disabled={auction === ''} sx={toggleSx}>
        Automático
      </ToggleButton>
      <ToggleButton value="CUSTOM" sx={toggleSx}>
        Personalizado
      </ToggleButton>
    </ToggleButtonGroup>
  );

  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: '8px', p: 2, bgcolor: 'background.default' }}>
      <ExternalFormSection title="Lote de tránsito" action={modeToggle}>
        <Typography variant="caption" color="text.secondary" sx={{ mt: -0.75, lineHeight: 1.4 }}>
          Recibe lo que quede sin destino. No lleva actividad ni tipo: se clasifica el lote propio al que pasan sus animales.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="flex-start">
          <TextField
            {...register('auction_number')}
            label="N° de subasta (opcional)"
            placeholder="Ej: 338"
            variant="filled"
            fullWidth
            error={!!errors.auction_number}
            helperText={errors.auction_number?.message ?? 'De un remate: sugiere el nombre del lote.'}
            sx={{ ...filledSx, flex: 1 }}
          />
          {mode === 'AUTO' ? (
            <TextField
              label="Nombre del lote"
              value={preview}
              variant="filled"
              fullWidth
              InputProps={{ readOnly: true }}
              helperText={`Subasta y N° de orden${orderNumber == null ? ' (se confirma al guardar)' : ''}.`}
              sx={{ ...filledSx, flex: 1, '& input': { fontWeight: 700, fontFamily: 'monospace' } }}
            />
          ) : (
            <TextField
              {...register('batch_name')}
              label="Nombre del lote (opcional)"
              variant="filled"
              fullWidth
              InputLabelProps={{ shrink: (watch('batch_name') ?? '') !== '' || undefined }}
              error={!!errors.batch_name}
              helperText={errors.batch_name?.message ?? 'Vacío: «Tránsito EN-…», con el código de la orden.'}
              sx={{ ...filledSx, flex: 1 }}
            />
          )}
        </Stack>
      </ExternalFormSection>
    </Box>
  );
};

export default ExternalBatchSection;

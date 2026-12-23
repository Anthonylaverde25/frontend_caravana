import React from 'react';
import { Box, InputAdornment, TextField } from '@mui/material';
import { ExternalBatchForm, ExternalFormSection, filledSx, kgAdornment } from './externalFormParts';
import { headCountOf } from './externalBatchSchema';

const kg = (value: number) => value.toLocaleString('es-AR', { maximumFractionDigits: 1 });

/**
 * Weight of the troop as purchased: approximate weight per head (required for an order), with the
 * kilos on the hoof it makes, and the optional shrink (desbaste). Registering an entry asks no
 * approximate weight: the animals are weighed at the chute, on the next step.
 */
export const ExternalWeightsHealthSection: React.FC<{ form: ExternalBatchForm }> = ({ form }) => {
  const { register, watch, formState } = form;
  const { errors } = formState;
  const weighedAtReception = watch('weighed_at_reception') === true;
  const weight = Number(watch('estimated_weight')) || null;
  const heads = headCountOf(watch('categories'));

  return (
    <ExternalFormSection id="weight" title="Peso" fill>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: weighedAtReception ? '1fr' : '1fr 1fr' }, gap: 2 }}>
        {!weighedAtReception && (
          <TextField
            {...register('estimated_weight')}
            label="Peso aproximado (kg/cab.)"
            type="number"
            variant="filled"
            required
            error={!!errors.estimated_weight}
            helperText={
              errors.estimated_weight?.message ??
              (weight != null && heads > 0 ? `≈ ${kg(weight * heads)} kg en pie` : 'Promedio por cabeza')
            }
            InputProps={{ endAdornment: kgAdornment }}
            sx={filledSx}
          />
        )}
        <TextField
          {...register('shrink_percent')}
          label="Desbaste (opcional)"
          type="number"
          variant="filled"
          inputProps={{ min: 0, max: 99.99, step: 0.1 }}
          error={!!errors.shrink_percent}
          helperText={
            errors.shrink_percent?.message ??
            (weighedAtReception ? 'Los animales se pesan en la manga, en el paso siguiente' : 'Descuento pactado sobre el peso')
          }
          InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
          sx={filledSx}
        />
      </Box>
    </ExternalFormSection>
  );
};

export default ExternalWeightsHealthSection;

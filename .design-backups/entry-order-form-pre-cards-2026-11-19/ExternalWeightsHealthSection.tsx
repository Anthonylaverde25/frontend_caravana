import React from 'react';
import { InputAdornment, Stack, TextField } from '@mui/material';
import { ExternalBatchForm, ExternalFormSection, filledSx, kgAdornment } from './externalFormParts';

/**
 * Weight of the troop as purchased: approximate weight per head (required for an order) and the
 * optional shrink (desbaste), side by side. Registering an entry asks no approximate weight: the
 * animals are weighed at the chute, one by one or by category, on the next step.
 */
export const ExternalWeightsHealthSection: React.FC<{
  form: ExternalBatchForm;
}> = ({ form }) => {
  const { register, watch, formState } = form;
  const { errors } = formState;
  const weighedAtReception = watch('weighed_at_reception') === true;

  return (
    <ExternalFormSection
      id="weight"
      title="Peso"
      description={
        weighedAtReception
          ? 'Los animales se pesan en la manga, en el paso siguiente.'
          : 'Peso promedio por cabeza que se pactó en la compra.'
      }
    >
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="flex-start">
        {!weighedAtReception && (
          <TextField
            {...register('estimated_weight')}
            label="Peso aproximado"
            type="number"
            variant="filled"
            required
            fullWidth
            error={!!errors.estimated_weight}
            helperText={errors.estimated_weight?.message ?? 'Promedio por cabeza'}
            InputProps={{ endAdornment: kgAdornment }}
            sx={{ ...filledSx, flex: 1 }}
          />
        )}
        <TextField
          {...register('shrink_percent')}
          label="Desbaste (opcional)"
          type="number"
          variant="filled"
          fullWidth
          inputProps={{ min: 0, max: 99.99, step: 0.1 }}
          error={!!errors.shrink_percent}
          helperText={errors.shrink_percent?.message ?? 'Descuento pactado sobre el peso'}
          InputProps={{
            endAdornment: <InputAdornment position="end">%</InputAdornment>
          }}
          sx={{ ...filledSx, flex: 1 }}
        />
      </Stack>
    </ExternalFormSection>
  );
};

export default ExternalWeightsHealthSection;

import React from 'react';
import { InputAdornment, TextField } from '@mui/material';
import {
  ExternalBatchForm,
  ExternalFormSection,
  OptionalGroup,
  clearFields,
  filledSx,
  hasValue,
  kgAdornment
} from './externalFormParts';

/**
 * Weight of the troop as purchased: approximate weight (required for an order) and the optional
 * shrink (desbaste), which stays hidden until asked for. Registering an entry asks no approximate
 * weight: the animals are weighed at the chute, one by one or by category, on the next step.
 * The weight range and the "sabe comer" / tick vaccination answers are no longer asked on screen.
 */
export const ExternalWeightsHealthSection: React.FC<{
  form: ExternalBatchForm;
}> = ({ form }) => {
  const { register, watch, formState } = form;
  const { errors } = formState;
  const weighedAtReception = watch('weighed_at_reception') === true;
  const shrinkFilled = hasValue(watch('shrink_percent')) || !!errors.shrink_percent;

  return (
    <ExternalFormSection title="Peso">
      {!weighedAtReception && (
        <TextField
          {...register('estimated_weight')}
          label="Peso aproximado"
          type="number"
          variant="filled"
          required
          error={!!errors.estimated_weight}
          helperText={errors.estimated_weight?.message ?? 'Promedio por cabeza'}
          InputProps={{ endAdornment: kgAdornment }}
          sx={filledSx}
        />
      )}

      <OptionalGroup
        addLabel="+ Desbaste"
        filled={shrinkFilled}
        onClear={() => clearFields(form, ['shrink_percent'])}
      >
        <TextField
          {...register('shrink_percent')}
          label="Desbaste (opcional)"
          type="number"
          variant="filled"
          inputProps={{ min: 0, max: 99.99, step: 0.1 }}
          error={!!errors.shrink_percent}
          helperText={errors.shrink_percent?.message}
          InputProps={{
            endAdornment: <InputAdornment position="end">%</InputAdornment>
          }}
          sx={filledSx}
        />
      </OptionalGroup>
    </ExternalFormSection>
  );
};

export default ExternalWeightsHealthSection;

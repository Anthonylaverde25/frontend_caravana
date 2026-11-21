import React from 'react';
import { TextField } from '@mui/material';
import { ExternalBatchForm, ExternalFormSection, filledSx } from './externalFormParts';

interface ExternalPurchaseSectionProps {
  form: ExternalBatchForm;
}

/**
 * Notes of the purchase, both optional and in sight: who is responsible for it and any remark.
 * The purchase date lives with the origin.
 */
export const ExternalPurchaseSection: React.FC<ExternalPurchaseSectionProps> = ({ form }) => {
  const { register, formState } = form;
  const { errors } = formState;

  return (
    <ExternalFormSection id="notes" title="Notas" description="Opcional. Quién sigue la compra y lo que convenga dejar escrito.">
      <TextField
        {...register('responsable')}
        label="Responsable (opcional)"
        variant="filled"
        fullWidth
        error={!!errors.responsable}
        helperText={errors.responsable?.message}
        sx={filledSx}
      />
      <TextField
        {...register('observations')}
        label="Observaciones (opcional)"
        variant="filled"
        fullWidth
        multiline
        minRows={2}
        error={!!errors.observations}
        helperText={errors.observations?.message}
        sx={filledSx}
      />
    </ExternalFormSection>
  );
};

export default ExternalPurchaseSection;

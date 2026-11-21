import React from 'react';
import { Box, TextField } from '@mui/material';
import { ExternalBatchForm, ExternalFormSection, filledSx } from './externalFormParts';

interface ExternalPurchaseSectionProps {
  form: ExternalBatchForm;
}

/**
 * Remarks of the purchase, optional and in sight. The date, the auction and the responsible
 * person live in "Compra".
 */
export const ExternalPurchaseSection: React.FC<ExternalPurchaseSectionProps> = ({ form }) => {
  const { register, formState } = form;
  const { errors } = formState;

  return (
    <ExternalFormSection
      id="notes"
      card={false}
      title={
        <>
          Observaciones
          <Box component="span" sx={{ textTransform: 'none', letterSpacing: 0, fontWeight: 500 }}>
            {' · opcional'}
          </Box>
        </>
      }
    >
      <TextField
        {...register('observations')}
        label="Observaciones"
        placeholder="Lo que convenga dejar escrito de la compra"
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

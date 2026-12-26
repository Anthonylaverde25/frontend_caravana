import React from 'react';
import { Box, FormHelperText, Stack, TextField, Typography } from '@mui/material';
import { filledSx } from '@/ui/batches/components/external/externalFormParts';
import type { BatchKey, ReceptionBatch } from '@/core/entry-orders/domain/rules/receptionDestinations';

interface HeadsByBatchFieldProps {
  batches: ReceptionBatch[];
  values: Record<string, string>;
  onChange: (key: BatchKey, value: string) => void;
  /** The head to split: those that arrived. Null while unknown. */
  heads: number | null;
  error: string | null;
}

/**
 * How many head went to each batch, when a reception by count sends animals to more than one:
 * whoever unloaded them knows, because they separated them. Each batch counts its head as pending
 * identification until their caravans are written.
 */
export const HeadsByBatchField: React.FC<HeadsByBatchFieldProps> = ({ batches, values, onChange, heads, error }) => {
  const sum = batches.reduce((total, b) => total + (Number(values[String(b.key)]) || 0), 0);

  return (
    <Box>
      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 'support', mb: 1 }}>
        ¿Cuántas cabezas fueron a cada lote?
      </Typography>
      <Stack spacing={1}>
        {batches.map((batch) => (
          <Stack key={String(batch.key)} direction="row" spacing={1.5} alignItems="center">
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontWeight: 600, fontSize: 'data' }} noWrap>
                {batch.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap component="div">
                {[...(batch.isTransit ? ['Tránsito'] : []), ...batch.rules].join(' · ')}
              </Typography>
            </Box>
            <TextField
              type="number"
              size="small"
              variant="filled"
              hiddenLabel
              value={values[String(batch.key)] ?? ''}
              onChange={(e) => onChange(batch.key, e.target.value)}
              inputProps={{ min: 0, 'aria-label': `Cabezas a ${batch.name}` }}
              InputProps={{ disableUnderline: true }}
              sx={{ ...filledSx, width: 110 }}
            />
          </Stack>
        ))}
      </Stack>
      <FormHelperText error={!!error}>
        {error ?? (heads != null ? `${sum} de ${heads} cabezas repartidas.` : 'Primero indicá cuántas cabezas llegaron.')}
      </FormHelperText>
    </Box>
  );
};

export default HeadsByBatchField;

import React from 'react';
import { Box, FormHelperText, Stack, TextField, Typography } from '@mui/material';
import { filledSx } from '@/ui/batches/components/external/externalFormParts';
import type { BatchKey, ReceptionBatch } from './receptionDestinations';

interface HeadsByBatchFieldProps {
  batches: ReceptionBatch[];
  values: Record<string, string>;
  onChange: (key: BatchKey, value: string) => void;
  /** The head to split: those that arrived without a caravan written here. Null while unknown. */
  heads: number | null;
  /** Some head came with their caravan: they already went to their batch and are not asked. */
  withCaravans: boolean;
  error: string | null;
}

/**
 * How many of the head without caravan went to each batch, when the reception sends animals to more
 * than one: whoever unloaded them knows, because they separated them. A head with its caravan goes
 * to the batch of its line and sex, so it is never asked. Each batch counts its head as pending
 * identification until their caravans are written.
 */
export const HeadsByBatchField: React.FC<HeadsByBatchFieldProps> = ({ batches, values, onChange, heads, withCaravans, error }) => {
  const sum = batches.reduce((total, b) => total + (Number(values[String(b.key)]) || 0), 0);

  return (
    <Box>
      <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.8rem', mb: 1 }}>
        {withCaravans
          ? heads === 1
            ? '¿A qué lote fue la cabeza sin caravana?'
            : `¿A qué lote fueron las ${heads ?? ''} cabezas sin caravana?`
          : '¿Cuántas cabezas fueron a cada lote?'}
      </Typography>
      <Stack spacing={1}>
        {batches.map((batch) => (
          <Stack key={String(batch.key)} direction="row" spacing={1.5} alignItems="center">
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.85rem' }} noWrap>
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

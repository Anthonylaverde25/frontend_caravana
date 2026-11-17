import React from 'react';
import { Box, InputAdornment, Paper, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import type { ReceptionRow, ReceptionTroopContext } from '../reception/useReceptionRows';
import { CategoryWeights, WeighingChoice, groupKeyOf } from './useCategoryWeights';

interface EntryWeightsCardProps {
  weights: CategoryWeights;
  rows: ReceptionRow[];
  troop: ReceptionTroopContext;
}

const filledSx = { '& .MuiFilledInput-root': { bgcolor: 'action.hover', borderRadius: '6px' } } as const;

/**
 * "Pesos" section of the "Registrar ingreso" confirmation: how the animals were weighed at the
 * chute. One by one, in the grid's weight column; or one average per category and sex, given to
 * the caravans with no weight of their own and recorded as an average, not as a weighing.
 */
export const EntryWeightsCard: React.FC<EntryWeightsCardProps> = ({ weights, rows, troop }) => {
  const tagged = rows.filter((row) => row.caravana.trim() !== '');
  const countOf = (key: string) => {
    const inGroup = tagged.filter((row) => groupKeyOf(row, troop) === key);

    return { head: inGroup.length, own: inGroup.filter((row) => row.weight.trim() !== '').length };
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
      <Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>Pesos</Typography>
      <ToggleButtonGroup
        exclusive
        fullWidth
        size="small"
        value={weights.choice}
        onChange={(_, value: WeighingChoice | null) => value && weights.setChoice(value)}
        sx={{ mb: 1.5, '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600 } }}
      >
        <ToggleButton value="INDIVIDUAL">Por animal</ToggleButton>
        <ToggleButton value="BY_CATEGORY">Por categoría</ToggleButton>
      </ToggleButtonGroup>

      {weights.choice === 'INDIVIDUAL' ? (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
          Cargá el peso de cada animal en la columna Peso (kg) de la planilla. Sin balanza, se puede dejar vacío.
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          {weights.groups.map((group) => {
            const { head, own } = countOf(group.key);

            return (
              <Box key={group.key} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {group.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {head} cab.{own > 0 ? ` · ${own} con peso propio` : ''}
                  </Typography>
                </Box>
                <TextField
                  label="Promedio"
                  type="number"
                  variant="filled"
                  size="small"
                  value={weights.valueOf(group.key)}
                  onChange={(e) => weights.setValue(group.key, e.target.value)}
                  inputProps={{ min: 0 }}
                  InputProps={{ disableUnderline: true, endAdornment: <InputAdornment position="end">kg</InputAdornment> }}
                  sx={{ ...filledSx, width: 130 }}
                />
              </Box>
            );
          })}
          <Typography variant="caption" color="text.secondary">
            Va a las caravanas sin peso propio y se guarda como promedio, no como pesada del animal. Un peso escrito en la planilla manda sobre el promedio.
          </Typography>
        </Stack>
      )}
    </Paper>
  );
};

export default EntryWeightsCard;

import React from 'react';
import { Box, InputAdornment, Paper, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import type { ReceptionRow, ReceptionTroopContext } from '@/core/entry-orders/domain/entities/ReceptionRow';
import { type WeighingChoice, weightGroupOfRow } from '@/core/entry-orders/domain/rules/categoryWeights';
import type { CategoryWeights } from './useCategoryWeights';

interface EntryWeightsCardProps {
  weights: CategoryWeights;
  rows: ReceptionRow[];
  troop: ReceptionTroopContext;
  /** Inside a step of the reception aside: no card nor title, and the explanation is the step's. */
  flat?: boolean;
}

const filledSx = { '& .MuiFilledInput-root': { bgcolor: 'action.hover', borderRadius: '6px' } } as const;

/**
 * "Pesos" section of every reception with caravans ("Registrar ingreso", "Recibir y registrar
 * caravanas", "Cargar caravanas"): how the animals were weighed at the chute. One by one, in the
 * grid's weight column; or one average per category and sex, given to the caravans with no weight
 * of their own and recorded as an average, not as a weighing. Weighing is optional: the caravans
 * left without weight and an average outside the declared range are told, never blocking.
 */
export const EntryWeightsCard: React.FC<EntryWeightsCardProps> = ({ weights, rows, troop, flat = false }) => {
  const tagged = rows.filter((row) => row.caravana.trim() !== '');
  const countOf = (key: string) => {
    const inGroup = tagged.filter((row) => weightGroupOfRow(row, troop) === key);

    return { head: inGroup.length, own: inGroup.filter((row) => row.weight.trim() !== '').length };
  };
  // Weighing is optional: these are told, never blocking.
  const unweighed = tagged.filter((row) => row.weight.trim() === '' && weights.averageOf(row) === null).length;
  const outOfRange = (value: string): boolean => {
    const kg = Number(value.replace(',', '.'));

    if (value.trim() === '' || !Number.isFinite(kg) || kg <= 0) return false;

    return (troop.minWeight != null && kg < troop.minWeight) || (troop.maxWeight != null && kg > troop.maxWeight);
  };
  const rangeText = `${troop.minWeight ?? '—'}–${troop.maxWeight ?? '—'} kg`;

  const body = (
    <>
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
        !flat && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
            Cargá el peso de cada animal en la columna Peso (kg) de la planilla. Sin balanza, se puede dejar vacío.
          </Typography>
        )
      ) : (
        <Stack spacing={1.5}>
          {weights.groups.map((group) => {
            const { head, own } = countOf(group.key);
            const value = weights.valueOf(group.key);

            return (
              <Box key={group.key} sx={{ display: 'flex', alignItems: flat ? 'center' : 'flex-start', gap: 1.5 }}>
                <Box sx={flat ? { width: 108, flexShrink: 0, minWidth: 0 } : { flex: 1, minWidth: 0 }}>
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
                  value={value}
                  onChange={(e) => weights.setValue(group.key, e.target.value)}
                  inputProps={{ min: 0 }}
                  InputProps={{ disableUnderline: true, endAdornment: <InputAdornment position="end">kg</InputAdornment> }}
                  helperText={outOfRange(value) ? `Fuera de ${rangeText}` : undefined}
                  FormHelperTextProps={{ sx: { color: 'warning.dark', mx: 0, lineHeight: 1.2 } }}
                  sx={{ ...filledSx, width: flat ? 'auto' : 130, flex: flat ? 1 : undefined, flexShrink: 0 }}
                />
              </Box>
            );
          })}
          {!flat && (
            <Typography variant="caption" color="text.secondary">
              Va a las caravanas sin peso propio y se guarda como promedio, no como pesada del animal. Un peso escrito en la planilla manda sobre el promedio.
            </Typography>
          )}
        </Stack>
      )}
      {unweighed > 0 && (
        <Typography variant="caption" sx={{ display: 'block', mt: flat ? 0 : 1, fontWeight: 600, color: 'warning.dark' }}>
          {unweighed === 1 ? '1 caravana queda sin peso.' : `${unweighed} caravanas quedan sin peso.`} Se registra igual.
        </Typography>
      )}
    </>
  );

  if (flat) return <Box>{body}</Box>;

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
      <Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>Pesos</Typography>
      {body}
    </Paper>
  );
};

export default EntryWeightsCard;

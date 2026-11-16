import React from 'react';
import { MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import { WEANING_TYPES, WEANING_TYPE_LABELS, WeaningOrderCategoryMode, WeaningType } from '@/features/weaning-orders/types';
import type { WeaningFormMode } from '../../hooks/useWeaningOrderForm';
import { filledInputProps, sectionTitleSx } from '../form/formStyles';

interface WeaningHowSectionProps {
  mode: WeaningFormMode;
  weaningType: WeaningType | '';
  onWeaningType: (type: WeaningType | '') => void;
  categoryMode: WeaningOrderCategoryMode;
  onCategoryMode: (mode: WeaningOrderCategoryMode) => void;
}

const TYPE_HINT: Record<WeaningType, string> = {
  TRADITIONAL: 'Destete convencional al pie de la madre (6 a 8 meses).',
  ANTICIPATED: 'Destete anticipado para alivio nutricional del vientre (4 a 5 meses).',
  EARLY: 'Destete precoz intensivo para recuperación rápida de la madre (60 a 90 días).'
};

const TYPE_AGE: Record<WeaningType, string> = { TRADITIONAL: ' (6 a 8 meses)', ANTICIPATED: ' (4 a 5 meses)', EARLY: ' (60 a 90 días)' };

/**
 * "2. Cómo se desteta": the weaning type and, for an order, whether the category changes. A
 * weaning already registered declares the category calf by calf on the grid ("Categoría nueva").
 */
export const WeaningHowSection: React.FC<WeaningHowSectionProps> = ({ mode, weaningType, onWeaningType, categoryMode, onCategoryMode }) => (
  <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
    <Typography sx={sectionTitleSx}>2. Cómo se desteta</Typography>
    <Stack spacing={1.5} sx={{ mt: 1.5 }}>
      <TextField
        select
        fullWidth
        variant="filled"
        label="Tipo de destete"
        value={weaningType}
        onChange={(e) => onWeaningType(e.target.value as WeaningType | '')}
        InputProps={filledInputProps}
        helperText={
          weaningType
            ? TYPE_HINT[weaningType]
            : mode === 'register'
              ? 'El tipo de destete no fue declarado.'
              : 'La planilla DEST-01 se emitirá con el casillero en blanco para marcar a campo.'
        }
      >
        <MenuItem value="">
          <em>{mode === 'register' ? 'Sin declarar' : 'Se marca en la manga'}</em>
        </MenuItem>
        {WEANING_TYPES.map((type) => (
          <MenuItem key={type} value={type}>
            {WEANING_TYPE_LABELS[type]}
            {TYPE_AGE[type]}
          </MenuItem>
        ))}
      </TextField>

      {mode === 'order' && (
        <TextField
          select
          fullWidth
          variant="filled"
          label="Categoría (C/S)"
          value={categoryMode}
          onChange={(e) => onCategoryMode(e.target.value as WeaningOrderCategoryMode)}
          InputProps={filledInputProps}
          helperText={
            categoryMode === 'KEEP'
              ? 'Las crías conservan su categoría actual.'
              : categoryMode === 'DECLARED'
                ? 'La nueva C/S se asignará en el paso de confirmación (por sexo o por animal).'
                : 'La planilla DEST-01 saldrá con la columna C/S en blanco para anotar en la manga.'
          }
        >
          <MenuItem value="KEEP">No cambia (conserva categoría actual)</MenuItem>
          <MenuItem value="DECLARED">Se declara ahora (asignar nueva C/S)</MenuItem>
          <MenuItem value="AT_CHUTE">En la manga (se decide e imprime en blanco)</MenuItem>
        </TextField>
      )}
    </Stack>
  </Paper>
);

export default WeaningHowSection;

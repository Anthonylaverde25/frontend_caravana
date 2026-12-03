import React from 'react';
import { MenuItem, TableCell, TextField } from '@mui/material';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { BirthHistoryRecord } from '@/features/gestation/hooks/useBirthHistory';
import { currentKeyOf, type CalfCategories } from './useCalfCategories';

interface WeaningCalfCategoryCellsProps {
  calf: BirthHistoryRecord;
  chosen: boolean;
  categories: CalfCategories;
  /** Keeps the click on the select from toggling the row. */
  onCellClick: (e: React.MouseEvent) => void;
  /** The server refused this category for the calf: the cell gets the error ring. */
  hasError?: boolean;
}

/**
 * "Categoría" (what the system holds, read-only) and "Categoría nueva" (equal to it unless it
 * changes at weaning). It opens preloaded with the current one, like the activity transfer; a
 * changed one is shown bold, in the primary color. Until the calf is picked it stays visible,
 * disabled, with its value in grey.
 */
export const WeaningCalfCategoryCells: React.FC<WeaningCalfCategoryCellsProps> = ({ calf, chosen, categories, onCellClick, hasError = false }) => {
  const { cellSx, inputSx, textCellSx, errorRing } = useGridCellStyles();
  const options = categories.optionsOf(calf);
  const current = currentKeyOf(calf);
  const value = categories.keyOf(calf);
  const changed = categories.isChanged(calf);
  // Said in the list itself: a calf offered only its current category is not a broken list.
  const narrowed = chosen ? categories.narrowedOf(calf) : 0;

  return (
    <>
      <TableCell sx={{ ...textCellSx, color: 'text.secondary' }}>{categories.currentLabelOf(calf)}</TableCell>
      <TableCell sx={{ ...cellSx, ...(hasError && errorRing) }} onClick={onCellClick}>
        <TextField
          select
          fullWidth
          size="small"
          disabled={!chosen || options.length === 0}
          value={options.some((o) => o.key === value) ? value : ''}
          onChange={(e) => categories.set(calf.calf_id, e.target.value)}
          SelectProps={{
            displayEmpty: true,
            renderValue: (key) => options.find((o) => o.key === key)?.label ?? (chosen ? 'Elegir…' : '')
          }}
          inputProps={{ 'aria-label': `Categoría nueva de ${calf.calf_identification}` }}
          sx={{
            ...inputSx,
            '& .MuiSelect-select': { fontWeight: changed ? 700 : 400, color: changed ? 'primary.main' : 'text.primary' }
          }}
        >
          {options.map((option) => (
            <MenuItem key={option.key} value={option.key} sx={{ fontSize: '0.85rem', pl: option.subcategoryId ? 3 : 2 }}>
              {option.key === current ? `${option.label} (actual)` : option.label}
            </MenuItem>
          ))}
          {narrowed > 0 && (
            <MenuItem disabled sx={{ fontSize: '0.75rem', whiteSpace: 'normal', maxWidth: 260, opacity: '1 !important', color: 'text.secondary' }}>
              {narrowed === 1 ? 'Otra categoría no entra' : `Otras ${narrowed} categorías no entran`} en el lote destino.
            </MenuItem>
          )}
        </TextField>
      </TableCell>
    </>
  );
};

export default WeaningCalfCategoryCells;

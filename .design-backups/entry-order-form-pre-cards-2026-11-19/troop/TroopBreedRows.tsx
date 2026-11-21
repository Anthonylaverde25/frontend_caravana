import React from 'react';
import { Box, IconButton, MenuItem, Stack, TextField, Tooltip, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Breed } from '@/core/breeds/domain/entities/Breed';
import { filledSx } from '../externalFormParts';
import type { IndexedBreed, TroopBreeds } from './useTroopBreeds';

interface BreedFieldErrors {
  breed_id?: { message?: string };
  color_id?: { message?: string };
  head_count?: { message?: string };
}

interface TroopBreedRowsProps {
  items: IndexedBreed[];
  catalogue: Breed[];
  isLoading: boolean;
  troopBreeds: TroopBreeds;
  /** The form's errors of `breeds`, by index. */
  errors?: (BreedFieldErrors | undefined)[];
  /** Whether the last breed can be removed (a whole-troop breed can; a line keeps one). */
  removableWhenSingle?: boolean;
  /** A line with more than one breed may say how many head are of each (optional). */
  askHeads?: boolean;
}

/**
 * The breeds of one line: its letter (what the chute writes down and the ING-02 prints), the breed
 * and, when the breed has them, its coat. A line with more than one breed can drop the extras.
 */
export const TroopBreedRows: React.FC<TroopBreedRowsProps> = ({
  items,
  catalogue,
  isLoading,
  troopBreeds,
  errors,
  removableWhenSingle = false,
  askHeads = false
}) => (
  <Stack spacing={1.25}>
    {items.map(({ entry, index }) => {
      const colors = catalogue.find((b) => b.id === entry.breed_id)?.colors ?? [];
      const fieldErrors = errors?.[index];
      const removable = removableWhenSingle || items.length > 1;

      return (
        <Stack key={index} direction="row" spacing={1.25} alignItems="flex-start">
          <Tooltip title={`Raza ${String.fromCharCode(65 + index)}: la letra que se anota en la manga`}>
            <Typography
              sx={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '0.8rem', color: 'text.secondary', width: 12, mt: 2, flexShrink: 0 }}
            >
              {String.fromCharCode(65 + index)}
            </Typography>
          </Tooltip>
          <TextField
            select
            fullWidth
            label="Raza"
            variant="filled"
            required
            value={entry.breed_id ?? ''}
            onChange={(e) => troopBreeds.update(index, { breed_id: Number(e.target.value), color_id: null })}
            error={!!fieldErrors?.breed_id}
            helperText={fieldErrors?.breed_id?.message ?? (isLoading ? 'Cargando razas…' : undefined)}
            sx={{ ...filledSx, flex: 1.2 }}
          >
            {catalogue.map((breed) => (
              <MenuItem key={breed.id} value={breed.id}>
                {breed.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            label="Pelaje"
            variant="filled"
            disabled={entry.breed_id == null || colors.length === 0}
            value={entry.color_id ?? ''}
            onChange={(e) => troopBreeds.update(index, { color_id: e.target.value === '' ? null : Number(e.target.value) })}
            error={!!fieldErrors?.color_id}
            helperText={
              fieldErrors?.color_id?.message ?? (entry.breed_id != null && colors.length === 0 ? 'Sin pelajes cargados' : undefined)
            }
            sx={{ ...filledSx, flex: 1 }}
          >
            <MenuItem value="">
              <em>Sin declarar</em>
            </MenuItem>
            {colors.map((color) => (
              <MenuItem key={color.id} value={color.id}>
                {color.name}
              </MenuItem>
            ))}
          </TextField>
          {askHeads && (
            <TextField
              label="Cabezas"
              type="number"
              variant="filled"
              value={entry.head_count ?? ''}
              onChange={(e) => troopBreeds.update(index, { head_count: e.target.value === '' ? null : Number(e.target.value) })}
              inputProps={{ min: 1, 'aria-label': `Cabezas de la raza ${String.fromCharCode(65 + index)}` }}
              error={!!fieldErrors?.head_count}
              helperText={fieldErrors?.head_count?.message}
              sx={{ ...filledSx, width: 92, flexShrink: 0 }}
            />
          )}
          <Box sx={{ width: 34, flexShrink: 0, mt: 1 }}>
            {removable && (
              <Tooltip title="Quitar raza">
                <IconButton size="small" onClick={() => troopBreeds.remove(index)} aria-label="Quitar raza">
                  <FuseSvgIcon size={16}>heroicons-outline:x-mark</FuseSvgIcon>
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Stack>
      );
    })}
  </Stack>
);

export default TroopBreedRows;

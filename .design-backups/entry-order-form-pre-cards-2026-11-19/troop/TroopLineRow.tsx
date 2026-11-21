import React from 'react';
import { Box, Button, IconButton, MenuItem, Stack, TextField, Tooltip, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { Breed } from '@/core/breeds/domain/entities/Breed';
import { ExternalBatchForm, filledSx } from '../externalFormParts';
import TroopBreedRows from './TroopBreedRows';
import type { TroopBreeds } from './useTroopBreeds';

const MAX_BREEDS = 10;

interface TroopLineRowProps {
  form: ExternalBatchForm;
  index: number;
  categories: { id: number; name: string }[];
  categoriesLoading: boolean;
  /** Categories already on another line: a category is declared once, with all its head. */
  taken: Set<number | null>;
  breedCatalogue: Breed[];
  breedsLoading: boolean;
  troopBreeds: TroopBreeds;
  breedCount: number;
  canRemove: boolean;
  onRemove: () => void;
  /** Under the line, full width: the calves' sex, on the calves' line. */
  children?: React.ReactNode;
}

/**
 * One line of the troop, the way a purchase is told: the category and its head on the left, its
 * breed and coat on the right ("5 Vaquillona · A Angus Negro"), with "Otra raza" when the category
 * comes in more than one.
 */
export const TroopLineRow: React.FC<TroopLineRowProps> = ({
  form,
  index,
  categories,
  categoriesLoading,
  taken,
  breedCatalogue,
  breedsLoading,
  troopBreeds,
  breedCount,
  canRemove,
  onRemove,
  children
}) => {
  const { watch, setValue, register, formState } = form;
  const lineErrors = formState.errors.categories?.[index];
  const position = index + 1;
  const breedErrors = formState.errors.breeds as unknown as Parameters<typeof TroopBreedRows>[0]['errors'];
  const lineBreeds = troopBreeds.of(position);
  const several = lineBreeds.length > 1;
  const lineHead = Number(watch(`categories.${index}.head_count`)) || null;
  const counted = lineBreeds.filter(({ entry }) => entry.head_count != null);
  const countedSum = counted.reduce((sum, { entry }) => sum + (Number(entry.head_count) || 0), 0);

  return (
    <Box sx={{ py: 2, '& + &': { borderTop: '1px dashed', borderColor: 'divider' } }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 1.25, md: 2 }} alignItems="flex-start">
        <Stack direction="row" spacing={1.25} alignItems="flex-start" sx={{ width: { xs: '100%', md: '42%' }, flexShrink: 0 }}>
          <TextField
            select
            fullWidth
            label="Categoría"
            variant="filled"
            required
            value={watch(`categories.${index}.category_id`) ?? ''}
            onChange={(e) => setValue(`categories.${index}.category_id`, Number(e.target.value), { shouldValidate: true })}
            error={!!lineErrors?.category_id}
            helperText={lineErrors?.category_id?.message ?? (categoriesLoading ? 'Cargando categorías…' : undefined)}
            sx={{ ...filledSx, flex: 1 }}
          >
            {categories.map((option) => (
              <MenuItem key={option.id} value={option.id} disabled={taken.has(option.id)}>
                {option.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            {...register(`categories.${index}.head_count`)}
            label="Cabezas"
            type="number"
            variant="filled"
            required
            inputProps={{ min: 1 }}
            error={!!lineErrors?.head_count}
            helperText={lineErrors?.head_count?.message}
            sx={{ ...filledSx, width: 104, flexShrink: 0 }}
          />
        </Stack>

        <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
          <TroopBreedRows
            items={lineBreeds}
            catalogue={breedCatalogue}
            isLoading={breedsLoading}
            troopBreeds={troopBreeds}
            errors={breedErrors}
            askHeads={several}
          />
          {several && (
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                ml: '22px',
                mt: 0.75,
                color: counted.length > 0 && lineHead != null && countedSum !== lineHead ? 'warning.main' : 'text.secondary'
              }}
            >
              {counted.length === 0
                ? 'Opcional: cuántas cabezas son de cada raza.'
                : `Cabezas por raza: ${countedSum} de ${lineHead ?? '—'}`}
            </Typography>
          )}
          <Button
            size="small"
            disabled={breedCount >= MAX_BREEDS}
            onClick={() => troopBreeds.add(position)}
            startIcon={<FuseSvgIcon size={14}>heroicons-outline:plus</FuseSvgIcon>}
            sx={{ ml: '22px', mt: 0.5, textTransform: 'none', fontWeight: 600, fontSize: '0.75rem' }}
          >
            Otra raza
          </Button>
        </Box>

        <Tooltip title={canRemove ? 'Quitar línea' : 'La tropa tiene al menos una línea'}>
          <span>
            <IconButton size="small" disabled={!canRemove} onClick={onRemove} sx={{ mt: { md: 1 } }} aria-label="Quitar línea">
              <FuseSvgIcon size={18}>heroicons-outline:trash</FuseSvgIcon>
            </IconButton>
          </span>
        </Tooltip>
      </Stack>

      {children && <Box sx={{ mt: 1.5 }}>{children}</Box>}
    </Box>
  );
};

export default TroopLineRow;

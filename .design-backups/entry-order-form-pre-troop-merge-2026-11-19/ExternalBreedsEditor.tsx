import React, { useEffect } from 'react';
import { useFieldArray } from 'react-hook-form';
import { Box, Button, FormHelperText, IconButton, MenuItem, Stack, TextField, Tooltip, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useBreeds } from '@/features/breeds/hooks/useBreeds';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';
import { ExternalBatchForm, ExternalFormSection, filledSx } from './externalFormParts';

const MAX_BREEDS = 10;

/**
 * One line per breed, each with its coat when the breed has them ("Angus · Negro"). The coats
 * offered are the ones the breed admits (breed_color). With several categories each breed says
 * which one it is for ("Para": the heifers Angus Negro, the cows Hereford Pampa), or the whole
 * troop: at the reception a caravan of a category with one breed takes it without being asked.
 * The letter of each line is what a caravan of a multi-breed troop refers to, and what the ING-02
 * sheet prints.
 */
export const ExternalBreedsEditor: React.FC<{ form: ExternalBatchForm }> = ({ form }) => {
  const { control, watch, setValue, formState } = form;
  const { errors } = formState;
  const { fields, append, remove } = useFieldArray({ control, name: 'breeds' });
  const { data: breeds = [], isLoading } = useBreeds();
  const lines = watch('breeds') ?? [];
  const { data: catalogue = [] } = useAnimalCategories();
  const categoryLines = (watch('categories') ?? [])
    .map((line, i) => ({ position: i + 1, name: catalogue.find((c) => c.id === line.category_id)?.name ?? null }))
    .filter((line): line is { position: number; name: string } => line.name != null);
  const asksCategory = categoryLines.length > 1;

  // A category removed, or a single one left: its breeds go back to the whole troop.
  useEffect(() => {
    lines.forEach((line, i) => {
      const position = line.category_position ?? null;

      if (position != null && (!asksCategory || !categoryLines.some((c) => c.position === position)))
        setValue(`breeds.${i}.category_position`, null);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asksCategory, categoryLines.map((c) => c.position).join(',')]);

  /** "Vaquillona: A · Angus Negro", per category, once some breed says its category. */
  const breedLabel = (i: number) => {
    const breed = breeds.find((b) => b.id === lines[i]?.breed_id);
    const color = breed?.colors?.find((c) => c.id === lines[i]?.color_id);

    return `${String.fromCharCode(65 + i)} · ${[breed?.name, color?.name].filter(Boolean).join(' ')}`;
  };
  const linked = asksCategory && lines.some((line) => line.category_position != null);
  const summary = linked
    ? categoryLines.map((c) => {
        const own = lines.map((line, i) => ({ line, i })).filter(({ line }) => line.breed_id != null && (line.category_position ?? null) === c.position);
        const whole = lines.map((line, i) => ({ line, i })).filter(({ line }) => line.breed_id != null && line.category_position == null);
        const of = [...own, ...whole].map(({ i }) => breedLabel(i));

        return { name: c.name, of };
      })
    : [];

  return (
    <ExternalFormSection
      id="breeds"
      title="Razas"
      description={asksCategory ? 'Raza y pelaje de la tropa; con varias categorías, para cuál es cada una.' : 'Raza y pelaje de la tropa. La letra es la que se anota en la manga.'}
    >
      <Stack spacing={1.25}>
        {fields.map((field, index) => {
          const breedId = lines[index]?.breed_id ?? null;
          const colors = breeds.find((b) => b.id === breedId)?.colors ?? [];
          const lineErrors = errors.breeds?.[index];

          return (
            <Stack key={field.id} direction="row" spacing={1.5} alignItems="flex-start">
              <Typography sx={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '0.85rem', mt: 2, width: 14, flexShrink: 0, color: 'text.secondary' }}>
                {String.fromCharCode(65 + index)}
              </Typography>
              <TextField
                select
                fullWidth
                label="Raza"
                variant="filled"
                value={breedId ?? ''}
                onChange={(e) => {
                  setValue(`breeds.${index}.breed_id`, Number(e.target.value), {
                    shouldValidate: true
                  });
                  setValue(`breeds.${index}.color_id`, null);
                }}
                error={!!lineErrors?.breed_id}
                helperText={lineErrors?.breed_id?.message ?? (isLoading ? 'Cargando razas…' : undefined)}
                sx={filledSx}
              >
                {breeds.map((breed) => (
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
                disabled={breedId == null || colors.length === 0}
                value={lines[index]?.color_id ?? ''}
                onChange={(e) =>
                  setValue(`breeds.${index}.color_id`, e.target.value === '' ? null : Number(e.target.value), { shouldValidate: true })
                }
                error={!!lineErrors?.color_id}
                helperText={
                  lineErrors?.color_id?.message ??
                  (breedId != null && colors.length === 0 ? 'La raza no tiene pelajes cargados' : undefined)
                }
                sx={filledSx}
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
              {asksCategory && (
                <TextField
                  select
                  fullWidth
                  label="Para"
                  variant="filled"
                  value={lines[index]?.category_position ?? ''}
                  onChange={(e) => setValue(`breeds.${index}.category_position`, e.target.value === '' ? null : Number(e.target.value), { shouldValidate: true })}
                  // Empty is a choice too: the breed of the whole troop.
                  SelectProps={{ displayEmpty: true }}
                  InputLabelProps={{ shrink: true }}
                  sx={filledSx}
                >
                  <MenuItem value="">
                    <em>Toda la tropa</em>
                  </MenuItem>
                  {categoryLines.map((c) => (
                    <MenuItem key={c.position} value={c.position}>
                      {c.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
              <Tooltip title={fields.length === 1 ? 'La tropa tiene al menos una raza' : 'Quitar raza'}>
                <span>
                  <IconButton size="small" disabled={fields.length === 1} onClick={() => remove(index)}>
                    <FuseSvgIcon size={18}>heroicons-outline:trash</FuseSvgIcon>
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          );
        })}

        {errors.breeds?.message && <FormHelperText error>{errors.breeds.message}</FormHelperText>}

        <Box>
          <Button
            size="small"
            disabled={fields.length >= MAX_BREEDS}
            onClick={() => append({ breed_id: null, color_id: null, category_position: null })}
            startIcon={<FuseSvgIcon size={16}>heroicons-outline:plus</FuseSvgIcon>}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Agregar raza
          </Button>
          {fields.length > 1 && !linked && (
            <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
              {asksCategory
                ? 'Indicá en «Para» de qué categoría es cada raza: al recibir, cada caravana toma la de su categoría.'
                : 'Con varias razas, al recibir se elige la raza de cada caravana.'}
            </Typography>
          )}
        </Box>

        {linked && (
          <Box sx={{ border: 1, borderColor: 'divider', borderRadius: '6px', p: 1.25 }}>
            {summary.map((row) => (
              <Typography key={row.name} variant="body2" sx={{ fontSize: '0.82rem', lineHeight: 1.6 }}>
                <strong>{row.name}</strong>
                {' → '}
                {row.of.length > 0 ? (
                  row.of.join(', ')
                ) : (
                  <Typography component="span" variant="body2" color="warning.main" sx={{ fontSize: '0.82rem' }}>
                    sin raza: elegila al recibir, caravana por caravana
                  </Typography>
                )}
              </Typography>
            ))}
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5, lineHeight: 1.3 }}>
              Al recibir, la caravana de una categoría con una sola raza la toma sola; si llega con otra, queda una novedad.
            </Typography>
          </Box>
        )}
      </Stack>
    </ExternalFormSection>
  );
};

export default ExternalBreedsEditor;

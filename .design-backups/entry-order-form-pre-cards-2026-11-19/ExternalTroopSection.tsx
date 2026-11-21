import React from 'react';
import { useFieldArray } from 'react-hook-form';
import { Box, Button, FormHelperText, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';
import { useBreeds } from '@/features/breeds/hooks/useBreeds';
import ExternalCalfSexField from './ExternalCalfSexField';
import { ExternalBatchForm, ExternalFormSection } from './externalFormParts';
import { headCountOf } from './externalBatchSchema';
import { useTroopSexes } from './useTroopSexes';
import TroopLineRow from './troop/TroopLineRow';
import TroopBreedRows from './troop/TroopBreedRows';
import { useTroopBreeds } from './troop/useTroopBreeds';

const MAX_CATEGORIES = 10;

/**
 * What was bought, one line per category: its head, breed and coat ("5 Vaquillona · Angus Negro",
 * "3 Vaca Adulta · Hereford"). The head of the troop is the sum of its lines, and so are its sexes:
 * each category carries its own, and only the calves' line asks (ExternalCalfSexField). At the
 * reception a caravan of a line with one breed takes it without being asked.
 */
export const ExternalTroopSection: React.FC<{ form: ExternalBatchForm }> = ({ form }) => {
  const { control, watch, formState } = form;
  const { errors } = formState;
  const { fields, append, remove } = useFieldArray({ control, name: 'categories' });
  const { data: categories = [], isLoading: categoriesLoading } = useAnimalCategories();
  const { data: breedCatalogue = [], isLoading: breedsLoading } = useBreeds();
  const troopBreeds = useTroopBreeds(form);
  const sexes = useTroopSexes(form);
  const lines = watch('categories') ?? [];
  const breedCount = (watch('breeds') ?? []).length;
  const total = headCountOf(lines);
  const wholeTroop = fields.length > 1 ? troopBreeds.of(null) : [];
  const sexError = errors.male_count?.message ?? errors.female_count?.message;

  const removeLine = (index: number) => {
    troopBreeds.removeLine(index + 1);
    remove(index);
  };

  return (
    <ExternalFormSection id="troop" title="Tropa" description="Qué se compró: cada categoría con sus cabezas, su raza y su pelaje.">
      <Box sx={{ mt: -2 }}>
        {fields.map((field, index) => (
          <TroopLineRow
            key={field.id}
            form={form}
            index={index}
            categories={categories}
            categoriesLoading={categoriesLoading}
            taken={new Set(lines.filter((_, i) => i !== index).map((line) => line.category_id))}
            breedCatalogue={breedCatalogue}
            breedsLoading={breedsLoading}
            troopBreeds={troopBreeds}
            breedCount={breedCount}
            canRemove={fields.length > 1}
            onRemove={() => removeLine(index)}
          >
            {sexes.calfIndex === index && <ExternalCalfSexField sexes={sexes} error={sexError} />}
          </TroopLineRow>
        ))}
      </Box>

      {wholeTroop.length > 0 && (
        <Box>
          <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, mb: 1 }}>Raza de toda la tropa</Typography>
          <TroopBreedRows
            items={wholeTroop}
            catalogue={breedCatalogue}
            isLoading={breedsLoading}
            troopBreeds={troopBreeds}
            errors={errors.breeds as never}
            removableWhenSingle
          />
        </Box>
      )}

      {errors.categories?.message && <FormHelperText error>{errors.categories.message}</FormHelperText>}
      {errors.breeds?.message && <FormHelperText error>{errors.breeds.message}</FormHelperText>}

      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ borderTop: 1, borderColor: 'divider', pt: 1.5 }}>
        <Button
          size="small"
          disabled={fields.length >= MAX_CATEGORIES}
          onClick={() => append({ category_id: null, head_count: null })}
          startIcon={<FuseSvgIcon size={16}>heroicons-outline:plus</FuseSvgIcon>}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Agregar categoría
        </Button>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          Total: {total} {total === 1 ? 'cabeza' : 'cabezas'}
          {sexes.summary ? ` · ${sexes.summary}` : ''}
        </Typography>
      </Stack>
    </ExternalFormSection>
  );
};

export default ExternalTroopSection;

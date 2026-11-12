import React, { useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import CategoryChangeCell, { CategoryPairValue } from '@/components/caravan/CategoryChangeCell';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';
import type { BirthHistoryRecord } from '@/features/gestation/hooks/useBirthHistory';
import type { WeaningOrderFormState } from '../../hooks/useWeaningOrderForm';
import { fitsAtWeaning, weaningCategoryCodes } from '@/core/categories/domain/weaningCategories';

interface WeaningCategoryBySexBarProps {
  form: WeaningOrderFormState;
  /** Sex of each calf of the order. */
  sexById: Record<number, 'M' | 'H' | null>;
  /** Each calf's record: its castration decides novillito or torito. */
  recordsById: Map<number, BirthHistoryRecord>;
}

/**
 * The new C/S when it is declared now: per calf in the table, or to all of them by sex from here.
 * The males' choice offers both novillito and torito; it is applied only to the males whose
 * castration allows it, and the others are left as they were and counted.
 */
export const WeaningCategoryBySexBar: React.FC<WeaningCategoryBySexBarProps> = ({ form, sexById, recordsById }) => {
  const [males, setMales] = useState<CategoryPairValue | null>(null);
  const [females, setFemales] = useState<CategoryPairValue | null>(null);
  const { categories } = useAnimalCategories();
  const { enqueueSnackbar } = useSnackbar();

  const applyBySex = () => {
    const codeOf = (pair: CategoryPairValue) => categories.find((c) => c.id === pair.categoryId)?.code ?? '';
    let skipped = 0;

    form.calfIds.forEach((id) => {
      const sex = sexById[id];
      const pair = sex === 'M' ? males : sex === 'H' ? females : null;

      if (!pair) return;

      if (!fitsAtWeaning(codeOf(pair), sex, recordsById.get(id)?.calf_is_castrated ?? null)) {
        skipped++;

        return;
      }

      form.updateCalf(id, { category: pair });
    });

    if (skipped > 0) {
      enqueueSnackbar(
        `${skipped} macho(s) no se cambiaron: castrado pasa a novillito y entero a torito. Revisalos en la tabla.`,
        { variant: 'warning' }
      );
    }
  };

  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      spacing={2}
      alignItems={{ md: 'flex-end' }}
      sx={{ p: 1.5, mb: 1.5, borderRadius: '6px', bgcolor: 'action.hover' }}
    >
      <Typography variant="body2" color="text.secondary" sx={{ alignSelf: { md: 'center' } }}>
        C/S nueva por sexo:
      </Typography>
      <Box>
        <Typography variant="caption" sx={{ fontWeight: 700 }}>
          Machos
        </Typography>
        <CategoryChangeCell current={null} value={males} onChange={setMales} sex="M" ariaLabel="C/S nueva de los machos" allowedCategoryCodes={weaningCategoryCodes('M', null)} />
      </Box>
      <Box>
        <Typography variant="caption" sx={{ fontWeight: 700 }}>
          Hembras
        </Typography>
        <CategoryChangeCell current={null} value={females} onChange={setFemales} sex="H" ariaLabel="C/S nueva de las hembras" allowedCategoryCodes={weaningCategoryCodes('H', null)} />
      </Box>
      <Button
        size="small"
        variant="outlined"
        disabled={!males && !females}
        onClick={applyBySex}
        sx={{ textTransform: 'none', fontWeight: 600, height: 34 }}
      >
        Aplicar a todas las crías
      </Button>
    </Stack>
  );
};

export default WeaningCategoryBySexBar;

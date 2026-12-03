import React from 'react';
import { Chip, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { BirthHistoryRecord } from '@/features/gestation/hooks/useBirthHistory';
import type { CalfCategories } from './useCalfCategories';

const KEEP = '__keep__';

interface WeaningCategoryAssignBarProps {
  /** The calves picked for the weaning. */
  calves: BirthHistoryRecord[];
  categories: CalfCategories;
}

/**
 * One new category for every picked calf it fits: "Vaquillona" reaches the females, "Torito" the
 * entire males, "Novillito" the castrated ones. Choosing the others in one go is two clicks; each
 * row can still change its own. "Categoría actual" undoes it.
 */
export const WeaningCategoryAssignBar: React.FC<WeaningCategoryAssignBarProps> = ({ calves, categories }) => {
  const { enqueueSnackbar } = useSnackbar();
  const changed = calves.filter(categories.isChanged).length;

  const pick = (raw: string) => {
    const key = raw === KEEP ? null : raw;
    const label = key === null ? 'su categoría actual' : (categories.bulkOptions.find((o) => o.key === key)?.label ?? key);
    const { applied, skipped } = categories.assign(calves, key);

    enqueueSnackbar(
      skipped > 0
        ? `${applied} cría(s) pasan a ${label}. ${skipped} no la admiten por sexo, castración o lote destino: quedan como estaban.`
        : `${applied} cría(s) pasan a ${label}.`,
      { variant: skipped > 0 ? 'warning' : 'success' }
    );
  };

  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      spacing={1.5}
      alignItems={{ xs: 'stretch', md: 'center' }}
      sx={{ px: 1.5, py: 1, borderRadius: '6px', bgcolor: 'action.hover' }}
    >
      <Stack direction="row" spacing={1} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
        <FuseSvgIcon size={16} sx={{ color: 'primary.main' }}>
          heroicons-outline:tag
        </FuseSvgIcon>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {calves.length === 0 ? 'Marcá crías para cambiarles la categoría en masa' : `Categoría nueva para las ${calves.length} marcadas:`}
        </Typography>
        <Chip size="small" variant="outlined" color={changed > 0 ? 'primary' : 'default'} label={changed === 0 ? 'Ninguna cambia' : changed === 1 ? '1 cambia' : `${changed} cambian`} />
      </Stack>
      <TextField
        select
        size="small"
        variant="filled"
        hiddenLabel
        disabled={calves.length === 0 || categories.bulkOptions.length === 0}
        value=""
        onChange={(e) => pick(e.target.value)}
        SelectProps={{ displayEmpty: true, renderValue: () => 'Categoría nueva…' }}
        InputProps={{ disableUnderline: true }}
        sx={{ minWidth: 220, '& .MuiFilledInput-root': { borderRadius: '6px', bgcolor: 'background.paper' } }}
      >
        <MenuItem value={KEEP} sx={{ fontSize: '0.85rem' }}>
          <em>Categoría actual (no cambia)</em>
        </MenuItem>
        {categories.bulkOptions.map((option) => (
          <MenuItem key={option.key} value={option.key} sx={{ fontSize: '0.85rem', pl: option.subcategoryId ? 3 : 2 }}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>
    </Stack>
  );
};

export default WeaningCategoryAssignBar;

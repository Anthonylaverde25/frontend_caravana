import { InputAdornment, Stack, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

export type WeighingTypesFilter = 'all' | 'enabled' | 'disabled';

interface WeighingTypesToolbarProps {
  filter: WeighingTypesFilter;
  onFilterChange: (filter: WeighingTypesFilter) => void;
  query: string;
  onQueryChange: (query: string) => void;
  counts: Record<WeighingTypesFilter, number>;
}

const FILTERS: { value: WeighingTypesFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'enabled', label: 'Habilitados' },
  { value: 'disabled', label: 'Deshabilitados' },
];

/** Above the weighing types grid: status filters with their counts and a search by name or code. */
export default function WeighingTypesToolbar({ filter, onFilterChange, query, onQueryChange, counts }: WeighingTypesToolbarProps) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }}>
      <ToggleButtonGroup
        exclusive
        size="small"
        value={filter}
        onChange={(_, value: WeighingTypesFilter | null) => value && onFilterChange(value)}
        aria-label="Mostrar tipos de pesaje"
        sx={{ '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600, px: 1.75, gap: 0.75 } }}
      >
        {FILTERS.map((f) => (
          <ToggleButton key={f.value} value={f.value}>
            {f.label}
            <span style={{ fontWeight: 500, opacity: 0.8 }}>{counts[f.value]}</span>
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <TextField
        size="small"
        variant="filled"
        hiddenLabel
        placeholder="Buscar por nombre o código"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        inputProps={{ 'aria-label': 'Buscar tipo de pesaje' }}
        sx={{ width: { xs: '100%', sm: 320 } }}
        InputProps={{
          disableUnderline: true,
          sx: { borderRadius: '8px', bgcolor: 'action.hover', height: 40 },
          startAdornment: (
            <InputAdornment position="start">
              <FuseSvgIcon size={18} sx={{ color: 'text.secondary' }}>
                heroicons-outline:magnifying-glass
              </FuseSvgIcon>
            </InputAdornment>
          ),
        }}
      />
    </Stack>
  );
}

import { InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ServicesQueueModel } from './useServicesQueue';

interface ServicesQueueFiltersProps {
  model: ServicesQueueModel;
  batchOptions: { id: number; name: string }[];
}

/** Both fields the height of the buttons of the header. */
const fieldSx = { '& .MuiOutlinedInput-root': { minHeight: 36, bgcolor: 'background.paper' } } as const;

/** Search and batch filters of the queue; the phase filter is the strip above. */
export default function ServicesQueueFilters({ model, batchOptions }: ServicesQueueFiltersProps) {
  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', md: 'center' }}>
      <TextField
        placeholder="Buscar por código o lote…"
        value={model.filters.search}
        onChange={(event) => model.setSearch(event.target.value)}
        sx={{ ...fieldSx, minWidth: { md: 306 } }}
        slotProps={{
          htmlInput: { 'aria-label': 'Buscar por código o lote' },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <FuseSvgIcon size={18}>heroicons-outline:magnifying-glass</FuseSvgIcon>
              </InputAdornment>
            ),
          },
        }}
      />
      <TextField
        select
        value={model.filters.batchId}
        onChange={(event) => model.setBatchId(event.target.value === 'ALL' ? 'ALL' : Number(event.target.value))}
        sx={{ ...fieldSx, minWidth: 192 }}
        slotProps={{ htmlInput: { 'aria-label': 'Lote' } }}
      >
        <MenuItem value="ALL">Todos los lotes</MenuItem>
        {batchOptions.map((batch) => (
          <MenuItem key={batch.id} value={batch.id}>
            {batch.name}
          </MenuItem>
        ))}
      </TextField>
      <Typography sx={{ fontSize: 'support', color: 'text.secondary', ml: { md: 'auto !important' } }}>
        {model.visibleCount} de {model.totalCount} órdenes · ordenadas por cercanía al cierre
      </Typography>
    </Stack>
  );
}

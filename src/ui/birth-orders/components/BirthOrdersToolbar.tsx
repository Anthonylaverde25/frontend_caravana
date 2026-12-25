import React from 'react';
import { Chip, InputAdornment, Paper, Stack, TextField } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ListingLayoutToggle from '@/components/data-table/ListingLayoutToggle';
import TransferOrdersStatusFilter, { TransferOrderStatusFilterValue } from '@/ui/transfer-orders/components/TransferOrdersStatusFilter';
import { useGroupedOrderStyles } from './grouped/useGroupedOrderStyles';

interface BirthOrdersToolbarProps {
  search: string;
  onSearch: (value: string) => void;
  status: TransferOrderStatusFilterValue;
  onStatus: (value: TransferOrderStatusFilterValue) => void;
  counts: Record<TransferOrderStatusFilterValue, number>;
  overdueOnly: boolean;
  onToggleOverdue: () => void;
  withOverdue: number;
}

/** Search, filters and the table / cards switch, in the filter bar of "Asignar a lote propio". */
export const BirthOrdersToolbar: React.FC<BirthOrdersToolbarProps> = ({
  search,
  onSearch,
  status,
  onStatus,
  counts,
  overdueOnly,
  onToggleOverdue,
  withOverdue
}) => {
  const { toolbarSx } = useGroupedOrderStyles();

  return (
    <Paper elevation={0} sx={toolbarSx}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', md: 'center' }} spacing={1.5}>
        <TextField
          size="small"
          hiddenLabel
          placeholder="Buscar por código, lote o responsable..."
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          sx={{ flexGrow: 1, maxWidth: { md: 380 }, '& .MuiOutlinedInput-root': { borderRadius: '6px', fontSize: 'data' } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <FuseSvgIcon size={18} color="action">
                  heroicons-outline:magnifying-glass
                </FuseSvgIcon>
              </InputAdornment>
            )
          }}
        />

        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap alignItems="center">
          <Chip
            clickable
            color={withOverdue > 0 ? 'warning' : 'default'}
            variant={overdueOnly ? 'filled' : 'outlined'}
            onClick={onToggleOverdue}
            icon={<FuseSvgIcon size={16}>heroicons-outline:exclamation-triangle</FuseSvgIcon>}
            label={`Con partos vencidos (${withOverdue})`}
            sx={{ height: 30, fontWeight: 600 }}
          />
          <TransferOrdersStatusFilter value={status} onChange={onStatus} counts={counts} />
          <ListingLayoutToggle listLabel="Tarjetas" />
        </Stack>
      </Stack>
    </Paper>
  );
};

export default BirthOrdersToolbar;

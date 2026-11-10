import { useMemo, useState } from 'react';
import { Box, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { type PaternitySireOption, type PendingPaternity, usePaternitySireOptions } from '@/features/paternity/hooks/usePendingPaternities';
import PaternityGrid from './PaternityGrid';
import PaternityToolbar from './PaternityToolbar';
import { calfTag, groupByOrder } from './paternityModel';
import type { PaternityController } from './usePaternityState';

const NO_MALES: PaternitySireOption[] = [];

interface PaternityPanelProps {
  state: PaternityController;
  calves: PendingPaternity[];
  isLoading: boolean;
}

/**
 * PaternityPanel
 *
 * Tab panel for "Paternidad pendiente": displays calves born without a confirmed sire,
 * grouped by service order, allowing the user to select the sire and identification method.
 */
export default function PaternityPanel({ state, calves, isLoading }: PaternityPanelProps) {
  const { data: males = NO_MALES } = usePaternitySireOptions();
  const [search, setSearch] = useState('');
  const [order, setOrder] = useState('all');

  const allGroups = useMemo(() => groupByOrder(calves), [calves]);
  const groups = useMemo(() => {
    const term = search.trim().toLowerCase();
    return groupByOrder(
      calves.filter(
        (calf) =>
          (order === 'all' || String(calf.service_order_id ?? 'none') === order) &&
          (term === '' || `${calfTag(calf)} ${calf.mother_identification ?? ''}`.toLowerCase().includes(term))
      )
    );
  }, [calves, search, order]);
  const shownIds = groups.flatMap((group) => group.calves.map((calf) => calf.calf_id));

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress size={32} />
      </Box>
    );
  }

  if (calves.length === 0) {
    return (
      <Paper elevation={0} sx={{ p: 6, textAlign: 'center', border: 1, borderColor: 'divider', borderRadius: '8px' }}>
        <FuseSvgIcon size={48} className="text-disabled mb-2">
          heroicons-outline:check-badge
        </FuseSvgIcon>
        <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 600 }}>
          No hay crías con la paternidad pendiente.
        </Typography>
      </Paper>
    );
  }

  return (
    <Stack spacing={1.5}>
      <PaternityToolbar
        search={search}
        onSearch={setSearch}
        orders={allGroups.map((group) => ({ key: group.key, name: group.name }))}
        order={order}
        onOrder={setOrder}
        pendingCount={calves.length}
        chosenCount={state.chosenCount}
        shownCount={shownIds.length}
        selectedCount={state.selected.size}
        onSelectShown={() => state.selectMany(shownIds, true)}
        onClearSelection={() => state.selectMany([...state.selected], false)}
        onApplyMethod={(method) => state.applyMethod([...state.selected], method)}
      />
      <PaternityGrid groups={groups} state={state} males={males} />
    </Stack>
  );
}

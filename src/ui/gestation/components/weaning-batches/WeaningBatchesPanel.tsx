import React, { useState, useMemo } from 'react';
import { Stack, useTheme } from '@mui/material';
import { useNavigate } from 'react-router';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { Batch } from '@/core/batches/domain/entities/Batch';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { useCompany } from '@/contexts/CompanyContext';

import { WeaningBatchSummaryCards, WeaningBatchKPIs } from './WeaningBatchSummaryCards';
import { WeaningBatchDataTable } from './WeaningBatchDataTable';
import { WeaningBatchDetailDrawer } from './WeaningBatchDetailDrawer';
import CreateWeaningBatchDialog from '../dialogs/CreateWeaningBatchDialog';
import { useOriginState } from '@/hooks/useBackUrl';

interface WeaningBatchesPanelProps {
  isCreateOpen: boolean;
  onOpenCreate: () => void;
  onCloseCreate: () => void;
}

/**
 * WeaningBatchesPanel
 *
 * Tab panel for "Lotes de Destete": displays weaning batches, summary KPIs,
 * creation dialog, and detail drawer.
 */
export const WeaningBatchesPanel: React.FC<WeaningBatchesPanelProps> = ({
  isCreateOpen,
  onOpenCreate,
  onCloseCreate,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const navigate = useNavigate();
  const origin = useOriginState();
  const { activeCompanyId } = useCompany();

  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);

  // Fetch batches & caravans
  const { data: batches = [], isLoading: isLoadingBatches, refetch: refetchBatches } = useBatches(
    undefined,
    undefined,
    'own'
  );
  const { data: caravans = [] } = useCaravans(activeCompanyId, 'own');

  // Filter Weaning Batches only
  const weaningBatches = useMemo(() => {
    return batches.filter((b) => b.isWeaning());
  }, [batches]);

  // Aggregate stats per weaning batch (calves count & sex distribution)
  const batchStatsMap = useMemo(() => {
    const map = new Map<number, { total: number; males: number; females: number }>();
    weaningBatches.forEach((batch) => {
      const batchCaravans = caravans.filter((c) => c.batch_id === batch.id);
      const males = batchCaravans.filter(
        (c) => c.sex === 'M' || (c.sex as string) === 'MACHO'
      ).length;
      const females = batchCaravans.filter(
        (c) => c.sex === 'H' || (c.sex as string) === 'F' || (c.sex as string) === 'HEMBRA'
      ).length;
      map.set(batch.id, {
        total: batchCaravans.length,
        males,
        females,
      });
    });
    return map;
  }, [weaningBatches, caravans]);

  // KPIs
  const kpis: WeaningBatchKPIs = useMemo(() => {
    let totalActive = 0;
    let totalCalves = 0;
    let totalMales = 0;
    let totalFemales = 0;
    let weightSum = 0;
    let weightCount = 0;

    weaningBatches.forEach((b) => {
      const stats = batchStatsMap.get(b.id) || { total: 0, males: 0, females: 0 };
      if (b.isActive()) {
        totalActive++;
        totalCalves += stats.total;
        totalMales += stats.males;
        totalFemales += stats.females;
      }
      const w = b.current_weight ?? b.weight;
      if (w != null && w > 0) {
        weightSum += w;
        weightCount++;
      }
    });

    const avgWeight = weightCount > 0 ? Number((weightSum / weightCount).toFixed(1)) : 0;

    return {
      totalBatches: weaningBatches.length,
      totalActive,
      totalCalves,
      totalMales,
      totalFemales,
      avgWeight,
    };
  }, [weaningBatches, batchStatsMap]);

  const handleViewCaravans = (batchId: number) => {
    navigate(`/herd/batches/${batchId}`, { state: origin });
  };

  const handleOpenDetailDrawer = (batch: Batch) => {
    setSelectedBatch(batch);
  };

  return (
    <>
      <Stack spacing={2.5}>
        {/* KPI Summary Cards */}
        <WeaningBatchSummaryCards kpis={kpis} isDark={isDark} />

        {/* Tabular Weaning Batches DataTable */}
        <WeaningBatchDataTable
          batches={weaningBatches}
          batchStatsMap={batchStatsMap}
          isLoading={isLoadingBatches}
          onOpenCreateDialog={onOpenCreate}
          onViewCaravans={handleViewCaravans}
          onOpenDetailDrawer={handleOpenDetailDrawer}
        />
      </Stack>

      {/* Weaning Batch Creation Dialog */}
      <CreateWeaningBatchDialog
        open={isCreateOpen}
        onClose={onCloseCreate}
        onSuccess={() => refetchBatches()}
      />

      {/* Weaning Batch Detail Drawer */}
      <WeaningBatchDetailDrawer
        open={Boolean(selectedBatch)}
        onClose={() => setSelectedBatch(null)}
        batch={selectedBatch}
        caravans={caravans}
        onNavigateToCaravans={handleViewCaravans}
      />
    </>
  );
};

export default WeaningBatchesPanel;

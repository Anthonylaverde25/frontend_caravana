import React, { useMemo } from 'react';
import {
  Box,
  Typography,
  Stack,
  TextField,
  Chip,
  Paper,
  InputAdornment,
  Button,
  Alert,
  alpha,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { useBusyBulls } from '@/features/gestation/hooks/useServiceOrderIssuance';
import { usePreServiceBulls } from '@/features/gestation/hooks/usePreServiceBulls';
import { assessBullRatio, bullRatioChipColor } from '@/core/caravans/domain/rules/assessBullRatio';
import { partitionFitSires } from '@/core/caravans/domain/rules/resolveSireAdmission';
import UnfitSiresNote from '@/ui/gestation/components/service-orders/UnfitSiresNote';
import StartBatchSiresTable from './StartBatchSiresTable';
import { useStartServiceTableStyles } from './useStartServiceTableStyles';
import { useHealthRetirementGate } from '@/ui/gestation/components/service-orders/health-retirement/useHealthRetirementGate';

interface StartBatchSiresStepProps {
  availableMales: Caravan[];
  selectedMaleIds: number[];
  setSelectedMaleIds: React.Dispatch<React.SetStateAction<number[]>>;
  femaleCount: number;
  maleSearch: string;
  setMaleSearch: (val: string) => void;
  /** The day the bulls enter: who was elsewhere on it is shown with his order and cannot be picked. */
  onDay?: string;
}

/**
 * StartBatchSiresStep
 * Step 1 coordinator: manages bull selection, andrological evaluation mapping (ADR-5),
 * live ratio calculations, search bar and delegates table to StartBatchSiresTable.
 * Only fit bulls are offered: one the owner excluded or the vet ruled out is just counted, and
 * one serving in another active order is shown with its order and cannot be picked.
 */
export const StartBatchSiresStep: React.FC<StartBatchSiresStepProps> = ({
  availableMales,
  selectedMaleIds,
  setSelectedMaleIds,
  femaleCount,
  maleSearch,
  setMaleSearch,
  onDay,
}) => {
  const { isDark, active } = useStartServiceTableStyles();
  const { data: preServiceBulls = [] } = usePreServiceBulls();
  const { data: allBusyBulls } = useBusyBulls(true, onDay);
  // Bulls an ended service left alone can be taken by this new order: shown, not blocked.
  const busyBulls = useMemo(
    () => (allBusyBulls ? new Map([...allBusyBulls].filter(([, b]) => !b.left_alone)) : undefined),
    [allBusyBulls]
  );
  const healthGate = useHealthRetirementGate();

  const bullHealthMap = useMemo(
    () => new Map(preServiceBulls.map((b) => [b.caravan_id, b])),
    [preServiceBulls]
  );

  const { fit: fitMales, unfitCount } = useMemo(
    () => partitionFitSires(availableMales, bullHealthMap),
    [availableMales, bullHealthMap]
  );

  const filteredMales = useMemo(() => {
    if (!maleSearch.trim()) return fitMales;
    const q = maleSearch.toLowerCase();
    return fitMales.filter(
      (m) =>
        m.identification?.toLowerCase().includes(q) ||
        m.batch_name?.toLowerCase().includes(q) ||
        m.breed?.toLowerCase().includes(q)
    );
  }, [fitMales, maleSearch]);

  const { ratio: bullRatio, level: ratioLevel, warning: ratioWarning } = assessBullRatio(selectedMaleIds.length, femaleCount);

  const eligibleMaleIds = useMemo(
    () => filteredMales.filter((m) => !busyBulls?.has(m.id!)).map((m) => m.id!),
    [filteredMales, busyBulls]
  );

  const allEligibleSelected = eligibleMaleIds.length > 0 && eligibleMaleIds.every((id) => selectedMaleIds.includes(id));
  const someEligibleSelected = eligibleMaleIds.some((id) => selectedMaleIds.includes(id)) && !allEligibleSelected;

  const handleToggleMale = (male: Caravan) => {
    if (selectedMaleIds.includes(male.id!)) {
      setSelectedMaleIds((prev) => prev.filter((id) => id !== male.id!));
      return;
    }
    healthGate.guard(male.id, () => setSelectedMaleIds((prev) => (prev.includes(male.id!) ? prev : [...prev, male.id!])));
  };

  // Who left his last service for health is asked about one by one, never marked in bulk.
  const handleToggleAllEligible = () => {
    const idSet = new Set(eligibleMaleIds);
    const bulk = eligibleMaleIds.filter((id) => !healthGate.retiredFor(id));
    setSelectedMaleIds((prev) =>
      allEligibleSelected ? prev.filter((id) => !idSet.has(id)) : Array.from(new Set([...prev, ...bulk]))
    );
  };

  return (
    <Stack spacing={2}>
      {/* Top Header Card: Bull Ratio & Guidelines */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: '8px',
          border: 1,
          borderColor: 'divider',
          bgcolor: 'background.default',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
        }}
      >
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Asignación de Torada (Reproductores)
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Los toros siguen en su Torada y salen con los vientres al lugar del servicio.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} alignItems="center">
          <Chip
            size="small"
            label={`${selectedMaleIds.length} Toros seleccionados`}
            color="primary"
            sx={{ fontWeight: 600 }}
          />
          <Chip
            size="small"
            label={`Ratio: ${bullRatio}%`}
            color={bullRatioChipColor(ratioLevel)}
            sx={{ fontWeight: 600 }}
          />
        </Stack>
      </Paper>

      {ratioWarning && (
        <Alert severity="warning" sx={{ py: 0.5, borderRadius: '8px' }}>
          {ratioWarning}
        </Alert>
      )}

      {/* Filter and Search Bar */}
      <Paper
        elevation={0}
        sx={{
          p: 1.5,
          borderRadius: '8px',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          flexWrap: 'wrap',
        }}
      >
        <TextField
          size="small"
          placeholder="Buscar reproductor por caravana, raza o lote actual..."
          value={maleSearch}
          onChange={(e) => setMaleSearch(e.target.value)}
          sx={{
            flexGrow: 1,
            maxWidth: { sm: 400 },
            '& .MuiOutlinedInput-root': { borderRadius: '6px', fontSize: 'data' },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <FuseSvgIcon size={18} color="action">heroicons-outline:magnifying-glass</FuseSvgIcon>
              </InputAdornment>
            ),
          }}
        />

        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            size="small"
            variant="outlined"
            label={`${eligibleMaleIds.length} disponibles`}
            sx={{ height: 28, px: 0.5, fontWeight: 600, fontSize: 'min' }}
          />

          <Button
            variant={allEligibleSelected ? 'contained' : 'outlined'}
            size="small"
            onClick={handleToggleAllEligible}
            disabled={eligibleMaleIds.length === 0}
            startIcon={
              <FuseSvgIcon size={15}>
                {allEligibleSelected ? 'heroicons-outline:x-mark' : 'heroicons-outline:check-circle'}
              </FuseSvgIcon>
            }
            sx={{ textTransform: 'none', height: 28, fontSize: 'min', fontWeight: 600, borderRadius: '6px' }}
          >
            {allEligibleSelected ? 'Deseleccionar' : 'Seleccionar Aptos'}
          </Button>
        </Stack>
      </Paper>

      <UnfitSiresNote count={unfitCount} />

      {/* Selection Banner (Pedigree style matching ExternalBatchAssignmentView) */}
      {selectedMaleIds.length > 0 && (
        <Paper
          elevation={0}
          sx={{
            p: 1.25,
            px: 2,
            borderRadius: '8px',
            border: '1px solid',
            borderColor: alpha(active, isDark ? 0.22 : 0.16),
            bgcolor: alpha(active, isDark ? 0.08 : 0.05),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.5,
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                px: 1.25,
                py: 0.4,
                borderRadius: '6px',
                bgcolor: alpha(active, 0.14),
                color: active,
                fontSize: 'min',
                fontWeight: 600,
              }}
            >
              {selectedMaleIds.length} {selectedMaleIds.length === 1 ? 'toro seleccionado' : 'toros seleccionados'} ({bullRatio}%)
            </Box>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
              Toros que salen con los vientres; siguen en su Torada, marcados en servicio.
            </Typography>
          </Stack>

          <Button
            size="small"
            onClick={() => setSelectedMaleIds([])}
            startIcon={<FuseSvgIcon size={14}>heroicons-outline:x-circle</FuseSvgIcon>}
            sx={{ textTransform: 'none', fontSize: 'min', fontWeight: 600, color: 'text.secondary', p: 0.5 }}
          >
            Limpiar Selección
          </Button>
        </Paper>
      )}

      {/* Canonical Data Table Presenter */}
      <StartBatchSiresTable
        males={filteredMales}
        bullHealthMap={bullHealthMap}
        busyBulls={allBusyBulls}
        selectedMaleIds={selectedMaleIds}
        onToggleMale={handleToggleMale}
        onToggleAllEligible={handleToggleAllEligible}
        allEligibleSelected={allEligibleSelected}
        someEligibleSelected={someEligibleSelected}
      />
      {healthGate.dialog}
    </Stack>
  );
};

export default StartBatchSiresStep;

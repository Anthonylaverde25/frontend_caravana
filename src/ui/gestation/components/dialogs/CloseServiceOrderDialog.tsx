import React, { useState, useEffect, useMemo } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Button,
  Typography,
  Stack,
  CircularProgress,
  Box,
  Divider,
  TextField,
  Alert,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useSnackbar } from 'notistack';
import { useCompany } from '@/contexts/CompanyContext';
import EmployeeAssigneeSelect from '@/components/employees/EmployeeAssigneeSelect';
import { todayLocal } from '@/core/service-orders/domain/rules/orderSheetDates';
import { firstWithdrawalDay, withdrawalDayProblem } from '@/core/service-orders/domain/rules/withdrawalDay';
import { ServiceOrder, useCloseServiceOrderWithBullWithdrawal, servesBatch } from '@/features/gestation/hooks/useServiceOrders';
import type { PlaceDecisionPayload } from '@/features/gestation/hooks/useServiceStartReview';
import { Batch } from '@/core/batches/domain/entities/Batch';
import { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { useBullDestinations } from '@/features/gestation/hooks/useBullDestinations';
import { useWithdrawalDestinations } from './withdraw-bulls/useWithdrawalDestinations';
import WithdrawalDestinationsSection from './withdraw-bulls/WithdrawalDestinationsSection';
import WithdrawalOrderBanner from './withdraw-bulls/WithdrawalOrderBanner';
import JuntadaFemalesSection from './withdraw-bulls/JuntadaFemalesSection';
import { useJuntadaFemalesChoice } from './withdraw-bulls/useJuntadaFemalesChoice';

interface CloseServiceOrderDialogProps {
  open: boolean;
  onClose: () => void;
  order: ServiceOrder | null;
  batch: Batch | null;
  batches: Batch[];
  caravans: Caravan[];
  onSuccess?: () => void;
}

export const CloseServiceOrderDialog: React.FC<CloseServiceOrderDialogProps> = ({
  open,
  onClose,
  order,
  batch,
  batches,
  caravans,
  onSuccess,
}) => {
  const { enqueueSnackbar } = useSnackbar();
  const { activeEmployeeId } = useCompany();
  const { mutate: closeService, isPending } = useCloseServiceOrderWithBullWithdrawal();

  const [withdrawalDate, setWithdrawalDate] = useState(todayLocal);
  const [observations, setObservations] = useState('');
  const [completedByEmployeeId, setCompletedByEmployeeId] = useState<number | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  const operationalBatches = useMemo(
    () => batches.filter((b) => b.isActive() && !b.provider_id && !b.is_system && !(order && servesBatch(order, b.id))),
    [batches, order]
  );

  const activeBullIds = useMemo(() => {
    if (!order) return [];
    if (order.male_details && order.male_details.length > 0) {
      return order.male_details.filter((d) => d.status === 'ACTIVE').map((d) => d.male_caravan_id);
    }
    return order.active_male_caravan_ids && order.active_male_caravan_ids.length > 0
      ? order.active_male_caravan_ids
      : order.male_caravan_ids || [];
  }, [order]);

  // Taken from the order, not from the caravans found: a list still loading is not "no bulls left".
  const hasBulls = activeBullIds.length > 0;

  const activeBulls = useMemo(() => {
    const caravanMap = new Map(caravans.map((c) => [c.id, c]));
    return activeBullIds.reduce<Caravan[]>((acc, id) => {
      const found = caravanMap.get(id);
      if (found) acc.push(found);
      return acc;
    }, []);
  }, [activeBullIds, caravans]);

  const destinations = useWithdrawalDestinations(open, order?.id, activeBulls, useBullDestinations(operationalBatches));
  const dayProblem = withdrawalDayProblem(order, withdrawalDate);
  const juntada = useJuntadaFemalesChoice(open, order?.id, withdrawalDate);

  useEffect(() => {
    if (open) {
      setWithdrawalDate(todayLocal());
      setObservations('');
      setCompletedByEmployeeId(activeEmployeeId ?? order?.assignee?.id ?? null);
      setShowErrors(false);
    }
  }, [open, activeEmployeeId, order?.assignee?.id]);

  const handleSubmit = () => {
    if (!order) return;
    if (!withdrawalDate || dayProblem || destinations.missing.length > 0 || juntada.missing) {
      setShowErrors(true);
      return;
    }
    const placeProblem = juntada.checkPlace();
    if (placeProblem) {
      enqueueSnackbar(placeProblem, { variant: 'warning' });
      return;
    }

    const payload: {
      id: number;
      withdrawalDate: string;
      observations?: string;
      defaultDestinationBatchId?: number | null;
      bullDestinations?: { male_caravan_id: number; destination_batch_id: number }[];
      completedByEmployeeId?: number | null;
      femalesAfterService?: 'MOVE_OUT' | 'STAY_WITH_BULLS' | null;
      femalesPaddockId?: number | null;
      placeDecisions?: PlaceDecisionPayload[];
    } = {
      id: order.id,
      withdrawalDate,
      observations: observations.trim() || undefined,
      completedByEmployeeId,
    };

    if (activeBulls.length > 0) Object.assign(payload, destinations.payload);
    Object.assign(payload, juntada.payload);

    closeService(payload, {
      onSuccess: () => {
        enqueueSnackbar('Torada retirada. La orden queda esperando su diagnóstico de gestación.', { variant: 'success' });
        onClose();
        onSuccess?.();
      },
      onError: (err: { response?: { data?: { message?: string; errors?: Record<string, string[]> } }; message?: string }) => {
        juntada.decisions.takeServerErrors(err?.response?.data?.errors);
        enqueueSnackbar(err?.response?.data?.message || err?.message || 'Error al retirar la torada', { variant: 'error' });
      },
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1 } }}>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1.5, borderBottom: (t) => `1px solid ${t.palette.divider}` }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 38, height: 38, borderRadius: '8px', bgcolor: 'tone.danger.soft', color: 'tone.danger.main' }}>
            <FuseSvgIcon size={22}>lucide:flag</FuseSvgIcon>
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: 'section', lineHeight: 1.2 }}>
              Retirar torada
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Fin del servicio físico: la orden se cierra después, con su diagnóstico
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} size="small" disabled={isPending}>
          <FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 2.5 }}>
        <Stack spacing={2.5}>
          <WithdrawalOrderBanner order={order} batch={batch} />

          <Box>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', mb: 0.8, display: 'block' }}>
              1. Fecha Efectiva de Retiro de Toros
            </Typography>
            <TextField
              type="date"
              fullWidth
              variant="filled"
              size="small"
              value={withdrawalDate}
              onChange={(e) => setWithdrawalDate(e.target.value)}
              error={Boolean(dayProblem) || (showErrors && !withdrawalDate)}
              helperText={dayProblem ?? 'El día en que los toros salieron del servicio'}
              inputProps={{ min: firstWithdrawalDay(order) ?? undefined, max: todayLocal() }}
              InputLabelProps={{ shrink: true }}
              disabled={isPending}
            />
          </Box>

          <Divider />

          {hasBulls && (
            <WithdrawalDestinationsSection
              bulls={activeBulls}
              destinations={destinations}
              showErrors={showErrors}
              disabled={isPending}
            />
          )}

          <JuntadaFemalesSection state={juntada} showErrors={showErrors} disabled={isPending} />

          <EmployeeAssigneeSelect
            size="small"
            label="Completada en campo por (opcional)"
            emptyLabel="Sin indicar"
            value={completedByEmployeeId}
            disabled={isPending}
            onChange={setCompletedByEmployeeId}
          />

          <Box>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', mb: 0.8, display: 'block' }}>
              {hasBulls ? 3 : 2}. Observaciones Zootécnicas de Cierre
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={2}
              variant="filled"
              size="small"
              placeholder="Ej: Toros retirados en buen estado corporal. Sin bajas sanitarias."
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              disabled={isPending}
            />
          </Box>

          <Alert severity="info" icon={<FuseSvgIcon size={20}>lucide:info</FuseSvgIcon>} sx={{ borderRadius: '6px' }}>
            <Typography variant="caption" sx={{ lineHeight: 1.4 }}>
              <strong>Efecto en el rodeo:</strong> {hasBulls ? 'los toros salen del servicio y quedan en el lote elegido (su Torada, si no se mueven).' : 'la orden ya no tiene toros propios: sólo termina el servicio.'} La orden queda <strong>esperando el diagnóstico</strong> (tacto sugerido 45 días después del retiro) y se cierra con &quot;Cerrar orden&quot;. Las vacías tactadas con los toros todavía en el lote vuelven a pendiente.
            </Typography>
          </Alert>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 2, borderTop: (t) => `1px solid ${t.palette.divider}`, justifyContent: 'space-between' }}>
        <Button onClick={onClose} disabled={isPending} sx={{ textTransform: 'none', fontWeight: 600 }}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSubmit}
          disabled={isPending}
          startIcon={isPending ? <CircularProgress size={16} color="inherit" /> : <FuseSvgIcon size={18}>lucide:check-circle</FuseSvgIcon>}
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', bgcolor: 'tone.danger.main', '&:hover': { bgcolor: 'tone.danger.main' } }}
        >
          {isPending ? 'Retirando…' : 'Confirmar retiro de torada'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CloseServiceOrderDialog;

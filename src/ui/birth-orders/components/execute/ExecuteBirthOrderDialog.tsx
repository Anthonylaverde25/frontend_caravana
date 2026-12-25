import React, { useMemo, useState } from 'react';
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { toast } from 'sonner';
import { useCompany } from '@/contexts/CompanyContext';
import EmployeeAssigneeSelect from '@/components/employees/EmployeeAssigneeSelect';
import type { BirthOrder } from '@/features/birth-orders/types';
import { birthOrderErrorMessage, isOpenBirthLine } from '@/features/birth-orders/types';
import { useExecuteBirthOrder } from '@/features/birth-orders/hooks/useBirthOrderMutations';
import BirthRollGrid from '../grid/BirthRollGrid';
import { femaleFromOrderAnimal } from '../grid/birthRollTypes';
import { useBirthCellErrors } from '../grid/useBirthCellErrors';
import { useBirthRollState } from '../grid/useBirthRollState';

interface ExecuteBirthOrderDialogProps {
  order: BirthOrder | null;
  onClose: () => void;
}

/**
 * "Ejecutar orden" from the screen: one round, loaded by hand instead of scanning its sheet. The
 * open females are listed overdue first, then soonest due; the ones left without an outcome stay
 * open for the next round. "No parió en fecha" alone reports a female past her due date. It goes
 * through the same PAR-01 processing as the paper.
 */
const ExecuteBirthOrderContent: React.FC<{ order: BirthOrder; onClose: () => void }> = ({ order, onClose }) => {
  const { activeEmployeeId } = useCompany();
  const execute = useExecuteBirthOrder();
  const [completedByEmployeeId, setCompletedByEmployeeId] = useState<number | null>(
    () => activeEmployeeId ?? order.assignee?.id ?? null
  );
  const females = useMemo(
    () =>
      order.animals
        .filter((a) => isOpenBirthLine(a.status))
        .sort(
          (a, b) =>
            Number(b.status === 'OVERDUE') - Number(a.status === 'OVERDUE') ||
            (a.estimated_due_date ?? '9999').localeCompare(b.estimated_due_date ?? '9999')
        )
        .map(femaleFromOrderAnimal),
    [order.animals]
  );
  const roll = useBirthRollState(females);
  const { errors, state, refusedRows } = useBirthCellErrors(execute.error, females, roll);
  const rowErrorCount = Object.keys(errors).length;
  const generalError = execute.error && refusedRows === 0 ? birthOrderErrorMessage(execute.error, 'No se pudo registrar la recorrida.') : null;

  // Validated on click, never by disabling the button: the warning says what is missing.
  const submit = () => {
    if (roll.resolved.length === 0) {
      toast.warning('Marcá el resultado de al menos un vientre. Los que quedan sin resultado siguen pendientes.');
      return;
    }

    if (roll.problems.length > 0) {
      toast.warning(`Revisá ${roll.problems.length} fila(s) antes de registrar: ${roll.problems[0]}`);
      return;
    }

    execute.mutate(
      {
        id: order.id,
        body: {
          animals: roll.payload(),
          weighing_incident: roll.incident,
          completed_by_employee_id: completedByEmployeeId
        }
      },
      { onSuccess: onClose }
    );
  };

  return (
    <>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 1.5 }}>
        <Box>
          <Typography sx={{ fontSize: 'section', fontWeight: 600 }}>
            Registrar recorrida ·{' '}
            <Box component="span" sx={{ fontVariantNumeric: 'tabular-nums' }}>
              {order.code}
            </Box>
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {order.pending_head_count} vientre(s) pendientes
            {order.overdue_head_count > 0 ? `, ${order.overdue_head_count} con parto vencido` : ''}. Los que dejes sin resultado siguen
            pendientes para la próxima recorrida.
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose} disabled={execute.isPending}>
          <FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {rowErrorCount > 0 && (
          <Alert severity="error" sx={{ mb: 1.5, borderRadius: '6px' }}>
            {rowErrorCount} vientre(s) con problemas: están marcados en la grilla. No se registró nada.
          </Alert>
        )}
        {generalError && (
          <Alert severity="error" sx={{ mb: 1.5, borderRadius: '6px' }}>
            {generalError}
          </Alert>
        )}
        <Box sx={{ mb: 1.5, maxWidth: 380 }}>
          <EmployeeAssigneeSelect
            size="small"
            label="Operario que realizó la recorrida (opcional)"
            emptyLabel="Sin indicar"
            value={completedByEmployeeId}
            onChange={setCompletedByEmployeeId}
            helperText="Precompletado automáticamente; cambialo sólo si la cerró otro operario."
          />
        </Box>
        <BirthRollGrid females={females} state={state} errors={errors} maxHeight="calc(var(--page-height, 100vh) - 440px)" allowOverdue />
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={onClose} disabled={execute.isPending} color="inherit" sx={{ textTransform: 'none', fontWeight: 600 }}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          disableElevation
          disabled={execute.isPending}
          onClick={submit}
          startIcon={execute.isPending ? <CircularProgress size={14} color="inherit" /> : <FuseSvgIcon size={16}>heroicons-outline:check-circle</FuseSvgIcon>}
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
        >
          Registrar {roll.resolved.length} resultado(s)
        </Button>
      </DialogActions>
    </>
  );
};

export const ExecuteBirthOrderDialog: React.FC<ExecuteBirthOrderDialogProps> = ({ order, onClose }) => (
  <Dialog
    open={order !== null}
    onClose={onClose}
    fullWidth
    maxWidth="xl"
    // Anchored to the top, not centred: a height change grows downwards and never moves the grid.
    sx={{ '& .MuiDialog-container': { alignItems: 'flex-start' } }}
    PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, mt: 4 } }}
  >
    {order && <ExecuteBirthOrderContent key={order.id} order={order} onClose={onClose} />}
  </Dialog>
);

export default ExecuteBirthOrderDialog;

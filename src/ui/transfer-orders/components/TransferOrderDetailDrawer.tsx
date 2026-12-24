import React, { useState } from 'react';
import { Box, CircularProgress, Divider, Drawer, IconButton, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useCompany } from '@/contexts/CompanyContext';
import EmployeeAssigneeSelect from '@/components/employees/EmployeeAssigneeSelect';
import OrderResponsibilityCard from '@/components/orders/OrderResponsibilityCard';
import { useTransferOrder } from '@/features/transfer-orders/hooks/useTransferOrder';
import {
  useAssignTransferOrder,
  useCancelTransferOrder,
  useCloseIncompleteTransferOrder
} from '@/features/transfer-orders/hooks/useTransferOrderMutations';
import TransferOrderStatusChip from './TransferOrderStatusChip';
import TransferOrderReasonDialog from './TransferOrderReasonDialog';
import TransferOrderDetailActions from './detail/TransferOrderDetailActions';
import TransferOrderDetailSummary from './detail/TransferOrderDetailSummary';
import TransferOrderRollTable from './detail/TransferOrderRollTable';
import TransferOrderHistoryTimeline from './detail/TransferOrderHistoryTimeline';
import TransferOrderIssueDialog from './TransferOrderIssueDialog';
import ExecuteTransferOrderContainer from './execute/ExecuteTransferOrderContainer';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';

interface TransferOrderDetailDrawerProps {
  orderId: number | null;
  onClose: () => void;
}

type ClosingAction = 'cancel' | 'close' | null;

/**
 * One order in full: figures, destinations, roll and history, and what can still be done
 * with it. Which actions appear follows the state machine — cancelling is only offered while
 * nothing moved, closing incomplete only once something did.
 */
export const TransferOrderDetailDrawer: React.FC<TransferOrderDetailDrawerProps> = ({ orderId, onClose }) => {
  const { activeEmployeeId } = useCompany();
  const { data: order, isLoading } = useTransferOrder(orderId);
  const assign = useAssignTransferOrder();
  const cancel = useCancelTransferOrder();
  const can = useCan();
  const canAssign = Boolean(
    order &&
      (order.is_open || order.is_editable) &&
      (can(Permission.HERD_TRANSFERS_WRITE) || can(Permission.HERD_ORDERS_EXECUTE))
  );
  const closeIncomplete = useCloseIncompleteTransferOrder();
  const [closing, setClosing] = useState<ClosingAction>(null);
  const [closeCompletedBy, setCloseCompletedBy] = useState<number | null>(null);
  const [isIssueOpen, setIsIssueOpen] = useState(false);
  const [isExecuteOpen, setIsExecuteOpen] = useState(false);

  const openClosing = (action: Exclude<ClosingAction, null>) => {
    setCloseCompletedBy(action === 'close' ? (activeEmployeeId ?? order?.assignee?.id ?? null) : null);
    setClosing(action);
  };

  const confirmClosing = (reason: string | null) => {
    if (!order) return;

    if (closing === 'cancel') {
      cancel.mutate({ id: order.id, reason }, { onSuccess: () => setClosing(null) });
      return;
    }

    closeIncomplete.mutate(
      { id: order.id, reason: reason ?? '', completed_by_employee_id: closeCompletedBy },
      { onSuccess: () => setClosing(null) }
    );
  };

  return (
    <Drawer
      anchor="right"
      open={orderId != null}
      onClose={onClose}
      PaperProps={{ sx: { width: { xs: '100%', md: 720 }, boxSizing: 'border-box', display: 'flex', flexDirection: 'column' } }}
    >
      <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <FuseSvgIcon size={22}>heroicons-outline:clipboard-document-check</FuseSvgIcon>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography sx={{ fontSize: 'section', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
              {order?.code ?? 'Orden de transferencia'}
            </Typography>
            {order && <TransferOrderStatusChip status={order.status} />}
          </Stack>
          {order && (
            <Typography variant="caption" color="text.secondary">
              {order.source_activity_name} → {order.destination_activity.name} · lote {order.source_batch.name}
            </Typography>
          )}
        </Box>
        <IconButton size="small" onClick={onClose}>
          <FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
        </IconButton>
      </Box>

      {isLoading || !order ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress size={28} />
        </Box>
      ) : (
        <>
          <Box sx={{ p: 2.5, overflowY: 'auto', flexGrow: 1 }}>
            <Stack spacing={2.5}>
              <OrderResponsibilityCard
                assignee={order.assignee}
                legacyResponsable={order.responsable}
                completedBy={order.completed_by}
                lastNotified={order.last_notified}
                canAssign={canAssign}
                isAssigning={assign.isPending}
                onAssign={(employeeId) => assign.mutate({ id: order.id, employee_id: employeeId })}
              />
              <TransferOrderDetailSummary order={order} />
              <Divider />
              <TransferOrderRollTable order={order} />
              <Divider />
              <TransferOrderHistoryTimeline history={order.history} />
            </Stack>
          </Box>

          <TransferOrderDetailActions
            order={order}
            onIssue={() => setIsIssueOpen(true)}
            onExecute={() => setIsExecuteOpen(true)}
            onCancel={() => openClosing('cancel')}
            onCloseIncomplete={() => openClosing('close')}
          />

          <TransferOrderIssueDialog
            order={isIssueOpen ? order : null}
            onClose={() => setIsIssueOpen(false)}
          />

          {order.is_open && (
            <ExecuteTransferOrderContainer
              open={isExecuteOpen}
              order={order}
              onClose={() => setIsExecuteOpen(false)}
              onExecuted={() => setIsExecuteOpen(false)}
            />
          )}

          <TransferOrderReasonDialog
            open={closing !== null}
            onClose={() => setClosing(null)}
            onConfirm={confirmClosing}
            isPending={cancel.isPending || closeIncomplete.isPending}
            code={order.code}
            reasonRequired={!(closing === 'cancel' && order.is_editable)}
            title={closing !== 'cancel' ? 'Cerrar incompleta' : order.is_editable ? 'Descartar borrador' : 'Anular orden'}
            explanation={
              closing === 'cancel' && order.is_editable
                ? 'El borrador no comprometía animales ni salió en papel. Queda descartado en el historial.'
                : closing === 'cancel'
                ? 'Nada se movió con esta orden. Queda anulada con su motivo y los animales dejan de estar comprometidos.'
                : `Se movieron ${order.moved_head_count} de ${order.planned_head_count}. La orden se da por terminada y los ${order.pending_head_count} pendientes quedan registrados como que no viajaron.`
            }
            confirmLabel={closing !== 'cancel' ? 'Cerrar incompleta' : order.is_editable ? 'Descartar borrador' : 'Anular orden'}
          >
            {closing === 'close' && (
              <EmployeeAssigneeSelect
                size="small"
                label="Completada en campo por (opcional)"
                emptyLabel="Sin indicar"
                value={closeCompletedBy}
                onChange={setCloseCompletedBy}
              />
            )}
          </TransferOrderReasonDialog>
        </>
      )}
    </Drawer>
  );
};

export default TransferOrderDetailDrawer;

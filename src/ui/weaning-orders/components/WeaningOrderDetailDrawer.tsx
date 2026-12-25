import React, { useState } from 'react';
import { Box, CircularProgress, Divider, Drawer, IconButton, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useCompany } from '@/contexts/CompanyContext';
import EmployeeAssigneeSelect from '@/components/employees/EmployeeAssigneeSelect';
import OrderResponsibilityCard from '@/components/orders/OrderResponsibilityCard';
import { useWeaningOrder } from '@/features/weaning-orders/hooks/useWeaningOrder';
import {
	useAssignWeaningOrder,
	useCancelWeaningOrder,
	useCloseIncompleteWeaningOrder
} from '@/features/weaning-orders/hooks/useWeaningOrderMutations';
import TransferOrderStatusChip from '@/ui/transfer-orders/components/TransferOrderStatusChip';
import TransferOrderReasonDialog from '@/ui/transfer-orders/components/TransferOrderReasonDialog';
import TransferOrderHistoryTimeline from '@/ui/transfer-orders/components/detail/TransferOrderHistoryTimeline';
import WeaningOrderDetailActions from './detail/WeaningOrderDetailActions';
import WeaningOrderDetailSummary from './detail/WeaningOrderDetailSummary';
import WeaningOrderRollTable from './detail/WeaningOrderRollTable';
import PendingMilestoneWeighingsPanel from '@/ui/milestone-weighings/components/PendingMilestoneWeighingsPanel';
import WeaningOrderIssueDialog from './WeaningOrderIssueDialog';
import ExecuteWeaningOrderDialog from './execute/ExecuteWeaningOrderDialog';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';

interface WeaningOrderDetailDrawerProps {
	orderId: number | null;
	onClose: () => void;
}

type ClosingAction = 'cancel' | 'close' | null;

/**
 * One weaning order in full — responsibility, figures, batches, calves and history — and what can
 * still be done with it, following the state machine.
 */
export const WeaningOrderDetailDrawer: React.FC<WeaningOrderDetailDrawerProps> = ({ orderId, onClose }) => {
	const { activeEmployeeId } = useCompany();
	const { data: order, isLoading } = useWeaningOrder(orderId);
	const can = useCan();
	const canAssign = Boolean(
		order && (order.is_open || order.is_editable) && can(Permission.BREEDING_WEANING_WRITE)
	);
	const assign = useAssignWeaningOrder();
	const cancel = useCancelWeaningOrder();
	const closeIncomplete = useCloseIncompleteWeaningOrder();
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
			PaperProps={{
				sx: {
					width: { xs: '100%', md: 760 },
					boxSizing: 'border-box',
					display: 'flex',
					flexDirection: 'column'
				}
			}}
		>
			<Box
				sx={{
					p: 2.5,
					borderBottom: '1px solid',
					borderColor: 'divider',
					display: 'flex',
					alignItems: 'center',
					gap: 1.5
				}}
			>
				<FuseSvgIcon size={22}>heroicons-outline:clipboard-document-check</FuseSvgIcon>
				<Box sx={{ flexGrow: 1, minWidth: 0 }}>
					<Stack
						direction="row"
						spacing={1}
						alignItems="center"
					>
						<Typography sx={{ fontSize: 'section', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
							{order?.code ?? 'Orden de destete'}
						</Typography>
						{order && <TransferOrderStatusChip status={order.status} />}
					</Stack>
					{order && (
						<Typography
							variant="caption"
							color="text.secondary"
						>
							Destete {order.weaning_type_label?.toLowerCase() ?? 'sin tipo declarado'} ·{' '}
							{order.planned_head_count} cría(s) · {order.kind_label}
						</Typography>
					)}
				</Box>
				<IconButton
					size="small"
					onClick={onClose}
				>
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
							<WeaningOrderDetailSummary order={order} />
							<PendingMilestoneWeighingsPanel filter={{ weaningOrderId: order.id }} />
							<Divider />
							<WeaningOrderRollTable order={order} />
							<Divider />
							<TransferOrderHistoryTimeline history={order.history} />
						</Stack>
					</Box>

					<WeaningOrderDetailActions
						order={order}
						onIssue={() => setIsIssueOpen(true)}
						onExecute={() => setIsExecuteOpen(true)}
						onCancel={() => openClosing('cancel')}
						onCloseIncomplete={() => openClosing('close')}
					/>

					<TransferOrderReasonDialog
						open={closing !== null}
						onClose={() => setClosing(null)}
						onConfirm={confirmClosing}
						isPending={cancel.isPending || closeIncomplete.isPending}
						code={order.code}
						reasonRequired={!(closing === 'cancel' && order.is_editable)}
						title={
							closing !== 'cancel'
								? 'Cerrar incompleta'
								: order.is_editable
									? 'Descartar borrador'
									: 'Anular orden'
						}
						explanation={
							closing === 'cancel' && order.is_editable
								? 'El borrador no comprometía crías ni salió en papel. Queda descartado en el historial.'
								: closing === 'cancel'
									? 'No se destetó ninguna cría con esta orden. Queda anulada con su motivo y las crías dejan de estar comprometidas.'
									: `Se destetaron ${order.weaned_head_count} de ${order.planned_head_count}. La orden se da por terminada y las ${order.pending_head_count} pendientes quedan registradas como no destetadas con ella.`
						}
						confirmLabel={
							closing !== 'cancel'
								? 'Cerrar incompleta'
								: order.is_editable
									? 'Descartar borrador'
									: 'Anular orden'
						}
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
					<WeaningOrderIssueDialog
						order={isIssueOpen ? order : null}
						onClose={() => setIsIssueOpen(false)}
					/>
					<ExecuteWeaningOrderDialog
						order={isExecuteOpen ? order : null}
						onClose={() => setIsExecuteOpen(false)}
					/>
				</>
			)}
		</Drawer>
	);
};

export default WeaningOrderDetailDrawer;

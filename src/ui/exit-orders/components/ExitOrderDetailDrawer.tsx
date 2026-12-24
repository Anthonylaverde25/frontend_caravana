import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Box, CircularProgress, Divider, Drawer, IconButton, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useCompany } from '@/contexts/CompanyContext';
import EmployeeAssigneeSelect from '@/components/employees/EmployeeAssigneeSelect';
import OrderResponsibilityCard from '@/components/orders/OrderResponsibilityCard';
import { useExitOrder } from '@/features/exit-orders/hooks/useExitOrders';
import {
	useAssignExitOrder,
	useCancelExitOrder,
	useCloseExitOrder,
	useRemoveExitOrderDte
} from '@/features/exit-orders/hooks/useExitOrderMutations';
import type { ExitOrder, ExitOrderLine } from '@/features/exit-orders/types';
import TransferOrderReasonDialog from '@/ui/transfer-orders/components/TransferOrderReasonDialog';
import ExitOrderStatusChip, { ExitOrderRegisteredChip, WithoutDteChip } from './ExitOrderStatusChip';
import ExitOrderDetailActions from './detail/ExitOrderDetailActions';
import ExitOrderDetailSummary from './detail/ExitOrderDetailSummary';
import ExitOrderCategoryBalance from './detail/ExitOrderCategoryBalance';
import ExitOrderNextStep from './detail/ExitOrderNextStep';
import ExitOrderRollTable from './detail/ExitOrderRollTable';
import ExitOrderDteList from './detail/ExitOrderDteList';
import ExitOrderHistoryTimeline from './detail/ExitOrderHistoryTimeline';
import AddExitDteDialog from './detail/AddExitDteDialog';
import VoidExitSaleDialog from './detail/void/VoidExitSaleDialog';
import { useCan } from '@/features/access/useCan';
import { Permission } from '@/core/access/permissions';
import ExitLineDeathDialog from './detail/ExitLineDeathDialog';

interface ExitOrderDetailDrawerProps {
	orderId: number | null;
	onClose: () => void;
}

type ClosingAction = 'cancel' | 'close' | null;

const closingCopy = (order: ExitOrder, action: Exclude<ClosingAction, null>) =>
	action === 'cancel'
		? {
				title: 'Anular orden',
				explanation:
					'Ningún animal salió con esta orden. Queda anulada con su motivo y los animales dejan de estar comprometidos.',
				confirmLabel: 'Anular orden'
			}
		: {
				title: 'Cerrar orden',
				explanation: `Salieron ${order.exited_count} de ${order.planned_head_count}. La orden se da por terminada y los ${order.pending_count} pendientes quedan como que no salieron.`,
				confirmLabel: 'Cerrar orden'
			};

/**
 * One exit order in full: figures, next step, roll, DTEs and history. The actions follow the
 * state: edit and cancel while nothing left, a new load or closing while it is partial, a DTE
 * whenever animals left without one.
 */
export const ExitOrderDetailDrawer: React.FC<ExitOrderDetailDrawerProps> = ({ orderId, onClose }) => {
	const navigate = useNavigate();
	const { activeEmployeeId } = useCompany();
	const { data: order, isLoading } = useExitOrder(orderId);
	const assign = useAssignExitOrder();
	const cancel = useCancelExitOrder();
	const close = useCloseExitOrder();
	const removeDte = useRemoveExitOrderDte();
	const [closing, setClosing] = useState<ClosingAction>(null);
	const [closeCompletedBy, setCloseCompletedBy] = useState<number | null>(null);
	const [addingDte, setAddingDte] = useState(false);
	const [voidingSale, setVoidingSale] = useState(false);
	const [dying, setDying] = useState<ExitOrderLine | null>(null);

	const can = useCan();
	// Sales decides the order (edit, void); the field carries it out (load, DTE, death on the line).
	const canEdit = can(Permission.SALES_WRITE);
	const canVoid = can(Permission.SALES_VOID);
	const canExecute = can(Permission.HERD_ORDERS_EXECUTE);

	const isOpen = order?.status === 'ISSUED' || order?.status === 'PARTIAL';

	const openClosing = (action: Exclude<ClosingAction, null>) => {
		setCloseCompletedBy(action === 'close' ? (activeEmployeeId ?? order?.assignee?.id ?? null) : null);
		setClosing(action);
	};

	const confirmClosing = (reason: string | null) => {
		if (!order || !closing) return;

		if (closing === 'cancel') {
			cancel.mutate({ id: order.id, reason: reason ?? '' }, { onSuccess: () => setClosing(null) });
			return;
		}

		close.mutate(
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
				<FuseSvgIcon size={22}>heroicons-outline:arrow-up-tray</FuseSvgIcon>
				<Box sx={{ flexGrow: 1, minWidth: 0 }}>
					<Stack
						direction="row"
						spacing={1}
						alignItems="center"
						flexWrap="wrap"
						useFlexGap
					>
						<Typography
							sx={{
								fontSize: 'section',
								fontWeight: 600,
								fontVariantNumeric: 'tabular-nums'
							}}
						>
							{order?.code ?? 'Orden de egreso'}
						</Typography>
						{order && <ExitOrderStatusChip status={order.status} />}
						{order?.kind === 'REGISTERED' && <ExitOrderRegisteredChip />}
						{order?.without_dte && <WithoutDteChip />}
					</Stack>
					{order && (
						<Typography
							variant="caption"
							color="text.secondary"
						>
							{order.reason_label} · {order.buyer?.name ?? 'sin comprador'}
						</Typography>
					)}
				</Box>
				<IconButton
					size="small"
					onClick={onClose}
					sx={{ color: 'primary.main' }}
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
							<ExitOrderNextStep
								order={order}
								onExecute={canExecute ? () => navigate(`/exit-orders/${order.id}/execute`) : undefined}
								onAddDte={canExecute ? () => setAddingDte(true) : undefined}
								onClose={canVoid ? () => openClosing('close') : undefined}
							/>
							<OrderResponsibilityCard
								assignee={order.assignee}
								legacyResponsable={order.responsable}
								completedBy={order.completed_by}
								lastNotified={order.last_notified}
								canAssign={Boolean(isOpen && (canEdit || canExecute))}
								isAssigning={assign.isPending}
								onAssign={(employeeId) => assign.mutate({ id: order.id, employee_id: employeeId })}
							/>
							<ExitOrderDetailSummary order={order} />
							<ExitOrderCategoryBalance order={order} />
							<Divider />
							<ExitOrderRollTable
								order={order}
								onRegisterDeath={isOpen && canExecute ? setDying : undefined}
							/>
							<Divider />
							<ExitOrderDteList
								order={order}
								onRemove={
									order.status !== 'CANCELLED' && canExecute
										? (dte) => removeDte.mutate({ id: order.id, dteId: dte.id })
										: undefined
								}
							/>
							<Divider />
							<ExitOrderHistoryTimeline history={order.history} />
						</Stack>
					</Box>

					<ExitOrderDetailActions
						order={order}
						onAddDte={() => setAddingDte(true)}
						onCancel={() => openClosing('cancel')}
						onVoidSale={() => setVoidingSale(true)}
					/>

					{closing && (
						<TransferOrderReasonDialog
							open
							onClose={() => setClosing(null)}
							onConfirm={confirmClosing}
							isPending={cancel.isPending || close.isPending}
							code={order.code}
							{...closingCopy(order, closing)}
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
					)}
					<VoidExitSaleDialog
						order={voidingSale ? order : null}
						onClose={() => setVoidingSale(false)}
					/>
					<AddExitDteDialog
						order={addingDte ? order : null}
						onClose={() => setAddingDte(false)}
					/>
					{dying && (
						<ExitLineDeathDialog
							order={order}
							line={dying}
							onClose={() => setDying(null)}
						/>
					)}
				</>
			)}
		</Drawer>
	);
};

export default ExitOrderDetailDrawer;

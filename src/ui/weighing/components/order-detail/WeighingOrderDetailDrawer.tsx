import React from 'react';
import { Box, Chip, CircularProgress, Divider, Drawer, IconButton, Paper, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import OrderResponsibilityCard from '@/components/orders/OrderResponsibilityCard';
import { Permission } from '@/core/access/permissions';
import { SHRUNK_CONDITION_LABELS } from '@/core/weighing/domain/entities/Weighing';
import { useCan } from '@/features/access/useCan';
import { useWeighingOrder } from '@/features/weighing/hooks/useWeighingOrder';
import { useAssignWeighingOrder } from '@/features/weighing/hooks/useWeighingOrderMutations';
import WeighingOrderDetailActions from './WeighingOrderDetailActions';
import WeighingOrderHistoryTimeline from './WeighingOrderHistoryTimeline';

interface WeighingOrderDetailDrawerProps {
	orderId: number | null;
	onClose: () => void;
}

/**
 * Full view of a weighing order: staff responsibility (inline reassignment while active),
 * weighing facts, timeline history, and WhatsApp delegation for firm open orders.
 */
export const WeighingOrderDetailDrawer: React.FC<WeighingOrderDetailDrawerProps> = ({ orderId, onClose }) => {
	const { data: order, isLoading } = useWeighingOrder(orderId);
	const assign = useAssignWeighingOrder();
	const can = useCan();
	const canAssign = Boolean(
		order &&
			(order.is_open || order.is_editable) &&
			(can(Permission.HERD_WEIGHINGS_WRITE) || can(Permission.HERD_ORDERS_EXECUTE))
	);

	return (
		<Drawer
			anchor="right"
			open={orderId != null}
			onClose={onClose}
			PaperProps={{
				sx: {
					width: { xs: '100%', md: 640 },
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
				<FuseSvgIcon size={22}>heroicons-outline:scale</FuseSvgIcon>
				<Box sx={{ flexGrow: 1, minWidth: 0 }}>
					<Stack
						direction="row"
						spacing={1}
						alignItems="center"
					>
						<Typography sx={{ fontSize: 'section', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
							{order?.code ?? 'Orden de pesaje'}
						</Typography>
						{order && (
							<Chip
								size="small"
								label={order.status_label}
								variant="outlined"
							/>
						)}
					</Stack>
					{order && (
						<Typography
							variant="caption"
							color="text.secondary"
						>
							{order.weighing_type_name}
							{order.batch_name ? ` · lote ${order.batch_name}` : ''}
						</Typography>
					)}
				</Box>
				<IconButton
					size="small"
					onClick={onClose}
					aria-label="Cerrar"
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

							<Paper
								variant="outlined"
								sx={{ p: 2, borderRadius: '8px' }}
							>
								<Typography
									variant="overline"
									sx={{ fontWeight: 600, color: 'text.secondary' }}
								>
									Resumen del pesaje
								</Typography>
								<Stack
									spacing={0.75}
									sx={{ mt: 1 }}
								>
									<Typography variant="body2">
										Fecha: <strong>{order.weighing_date}</strong>
										{order.weighing_time ? ` (${order.weighing_time})` : ''}
									</Typography>
									<Typography variant="body2">
										Desbaste:{' '}
										<strong>
											{SHRUNK_CONDITION_LABELS[order.shrunk_condition]}
											{order.shrink_pct != null ? ` (${order.shrink_pct}%)` : ''}
										</strong>
									</Typography>
									<Typography variant="body2">
										Cabezas:{' '}
										<strong>
											{order.weighed_count} pesadas / {order.planned_head_count} planificadas
										</strong>
									</Typography>
									{order.average_weight != null && (
										<Typography variant="body2">
											Promedio:{' '}
											<strong>{order.average_weight.toLocaleString('es-AR')} kg/cab</strong>
										</Typography>
									)}
									{order.observations && (
										<Typography
											variant="body2"
											color="text.secondary"
										>
											Observaciones: {order.observations}
										</Typography>
									)}
								</Stack>
							</Paper>

							{order.history && order.history.length > 0 && (
								<>
									<Divider />
									<WeighingOrderHistoryTimeline history={order.history} />
								</>
							)}
						</Stack>
					</Box>

					<WeighingOrderDetailActions order={order} />
				</>
			)}
		</Drawer>
	);
};

export default WeighingOrderDetailDrawer;

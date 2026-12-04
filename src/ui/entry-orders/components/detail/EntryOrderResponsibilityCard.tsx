import React from 'react';
import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useAssignEntryOrder } from '@/features/entry-orders/hooks/useEntryOrderMutations';
import type { EntryOrder } from '@/features/entry-orders/types';
import EmployeeAssigneeSelect from '@/components/employees/EmployeeAssigneeSelect';
import { formatDateTime } from '../entryOrderFormat';

interface EntryOrderResponsibilityCardProps {
	order: EntryOrder;
}

/**
 * Displays who is assigned to execute an entry order, allows inline reassignment while the order
 * is open, surfaces shift handovers (`completed_by`), and records the latest WhatsApp notification.
 */
export const EntryOrderResponsibilityCard: React.FC<EntryOrderResponsibilityCardProps> = ({ order }) => {
	const can = useCan();
	const assign = useAssignEntryOrder();
	const canAssign = order.is_open && (can(Permission.PURCHASES_WRITE) || can(Permission.HERD_ORDERS_EXECUTE));
	const assigneeName = order.assignee?.name ?? order.responsable ?? null;
	const hasHandover = Boolean(
		order.completed_by && order.assignee && order.completed_by.id !== order.assignee.id
	);

	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px' }}
		>
			<Stack spacing={1.5}>
				<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
					<Typography
						variant="overline"
						sx={{ fontWeight: 800, color: 'text.secondary', lineHeight: 1.2 }}
					>
						Responsable de ejecución
					</Typography>
					{order.last_notified && (
						<Chip
							size="small"
							color="success"
							variant="outlined"
							icon={<FuseSvgIcon size={14}>heroicons-outline:chat-bubble-left-right</FuseSvgIcon>}
							label={`Comunicada a ${order.last_notified.employee.name ?? 'Personal'} · ${formatDateTime(order.last_notified.at)}`}
							sx={{ fontSize: '0.72rem', fontWeight: 600 }}
						/>
					)}
				</Box>

				{canAssign ? (
					<EmployeeAssigneeSelect
						size="small"
						label="Asignada a"
						value={order.assignee?.id ?? null}
						disabled={assign.isPending}
						helperText={
							!order.assignee && order.responsable
								? `Texto anterior: "${order.responsable}" (elegí un miembro del personal para vincularlo)`
								: undefined
						}
						onChange={(employeeId) => assign.mutate({ id: order.id, employee_id: employeeId })}
					/>
				) : (
					<Typography variant="body2">
						<Box
							component="span"
							sx={{ color: 'text.secondary', mr: 0.75 }}
						>
							Asignada a:
						</Box>
						<Box
							component="span"
							sx={{ fontWeight: 600, color: assigneeName ? 'text.primary' : 'text.disabled' }}
						>
							{assigneeName ?? 'Sin asignar'}
						</Box>
					</Typography>
				)}

				{order.completed_by && (
					<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
						<FuseSvgIcon
							size={15}
							color="action"
						>
							heroicons-outline:check-circle
						</FuseSvgIcon>
						<Typography
							variant="body2"
							color="text.secondary"
						>
							Completada en campo por{' '}
							<Box
								component="span"
								sx={{ fontWeight: 700, color: 'text.primary' }}
							>
								{order.completed_by.name ?? `Personal #${order.completed_by.id}`}
							</Box>
							{hasHandover && order.assignee?.name ? ` (relevo de ${order.assignee.name})` : ''}
						</Typography>
					</Box>
				)}
			</Stack>
		</Paper>
	);
};

export default EntryOrderResponsibilityCard;

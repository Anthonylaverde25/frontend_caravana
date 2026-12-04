import React from 'react';
import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import EmployeeAssigneeSelect from '@/components/employees/EmployeeAssigneeSelect';

export interface OrderStaffRef {
	id: number;
	name: string | null;
}

export interface OrderNotificationRef {
	employee: OrderStaffRef;
	at: string;
}

export interface OrderResponsibilityCardProps {
	assignee: OrderStaffRef | null;
	legacyResponsable?: string | null;
	completedBy: OrderStaffRef | null;
	lastNotified: OrderNotificationRef | null;
	canAssign: boolean;
	isAssigning?: boolean;
	onAssign?: (employeeId: number | null) => void;
}

function formatDateTime(iso: string | null): string {
	if (!iso) return '—';
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;

	return date.toLocaleString('es-AR', {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit'
	});
}

/**
 * Shared order responsibility card for any operational order drawer:
 * displays assigned staff (with inline reassignment while open), shift handover completion
 * (`completedBy`), and latest WhatsApp communication timestamp/recipient (`lastNotified`).
 */
export const OrderResponsibilityCard: React.FC<OrderResponsibilityCardProps> = ({
	assignee,
	legacyResponsable = null,
	completedBy,
	lastNotified,
	canAssign,
	isAssigning = false,
	onAssign
}) => {
	const assigneeName = assignee?.name ?? legacyResponsable ?? null;
	const hasHandover = Boolean(completedBy && assignee && completedBy.id !== assignee.id);

	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px' }}
		>
			<Stack spacing={1.5}>
				<Box
					sx={{
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
						gap: 1,
						flexWrap: 'wrap'
					}}
				>
					<Typography
						variant="overline"
						sx={{ fontWeight: 800, color: 'text.secondary', lineHeight: 1.2 }}
					>
						Responsable de ejecución
					</Typography>
					{lastNotified && (
						<Chip
							size="small"
							color="success"
							variant="outlined"
							icon={<FuseSvgIcon size={14}>heroicons-outline:chat-bubble-left-right</FuseSvgIcon>}
							label={`Comunicada a ${lastNotified.employee.name ?? 'Personal'} · ${formatDateTime(lastNotified.at)}`}
							sx={{ fontSize: '0.72rem', fontWeight: 600 }}
						/>
					)}
				</Box>

				{canAssign && onAssign ? (
					<EmployeeAssigneeSelect
						size="small"
						label="Asignada a"
						value={assignee?.id ?? null}
						disabled={isAssigning}
						helperText={
							!assignee && legacyResponsable
								? `Texto anterior: "${legacyResponsable}" (elegí un miembro del personal para vincularlo)`
								: undefined
						}
						onChange={onAssign}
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

				{completedBy && (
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
								{completedBy.name ?? `Personal #${completedBy.id}`}
							</Box>
							{hasHandover && assignee?.name ? ` (relevo de ${assignee.name})` : ''}
						</Typography>
					</Box>
				)}
			</Stack>
		</Paper>
	);
};

export default OrderResponsibilityCard;

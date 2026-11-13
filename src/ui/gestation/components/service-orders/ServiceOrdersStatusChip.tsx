import { useState } from 'react';
import {
	Chip,
	CircularProgress,
	Menu,
	MenuItem,
	useTheme
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useUpdateServiceOrderStatus, type ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { toast } from 'sonner';
import { getServiceOrderPhase } from '../../utils/serviceOrderPhase';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';

export const getServiceStatusConfig = (status: string) => {
	switch (status.toUpperCase()) {
		case 'PLANNED':
			return { label: 'Planificada', color: 'info' as const };
		case 'DRAFT':
			return { label: 'Borrador', color: 'default' as const };
		case 'APPROVED':
			return { label: 'En servicio', color: 'info' as const };
		case 'BULLS_WITHDRAWN':
			return { label: 'Torada retirada', color: 'warning' as const };
		case 'SERVICE_ENDED':
			return { label: 'Servicio terminado', color: 'warning' as const };
		case 'SUCCESS':
			return { label: 'Diagnosticada', color: 'success' as const };
		case 'REJECTED':
			return { label: 'Rechazada', color: 'error' as const };
		case 'CANCELLED':
			return { label: 'Cancelada', color: 'default' as const };
		default:
			return { label: status, color: 'default' as const };
	}
};

interface ServiceOrdersStatusChipProps {
	order: ServiceOrder;
	disabled?: boolean;
}

const compactChipSx = {
	height: 20,
	fontSize: '0.7rem',
	fontWeight: 700,
	cursor: 'pointer',
	'& .MuiChip-label': { px: 0.75 },
	'& .MuiChip-icon': {
		order: 1,
		marginLeft: '2px',
		marginRight: '-3px'
	}
};

export function ServiceOrdersStatusChip({ order, disabled = false }: ServiceOrdersStatusChipProps) {
	// Rejecting or cancelling a service that already started is voiding it (breeding.services.void).
	const canVoid = useCan()(Permission.BREEDING_SERVICES_VOID);
	const canCut = canVoid || ['DRAFT', 'PLANNED'].includes(String(order.status).toUpperCase());
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const open = Boolean(anchorEl);
	const updateStatusMutation = useUpdateServiceOrderStatus();
	const theme = useTheme();

	// A planned order only starts or is cancelled, from its row: no administrative status change.
	const isPlanned = order.status === 'PLANNED';

	const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
		if (isPlanned || disabled || updateStatusMutation.isPending) return;
		setAnchorEl(event.currentTarget);
	};

	const handleClose = () => {
		setAnchorEl(null);
	};

	const handleStatusChange = async (status: string) => {
		handleClose();
		if (status === order.status) return;

		try {
			await updateStatusMutation.mutateAsync({ id: order.id, status });
			toast.success(`Estado actualizado a ${getServiceStatusConfig(status).label}`);
		} catch (e: any) {
			toast.error(`Error al actualizar el estado: ${e.response?.data?.message || e.message}`);
		}
	};

	const phase = getServiceOrderPhase(order);

	return (
		<>
			<Chip
				label={phase.label}
				size="small"
				color={phase.color}
				variant={phase.phase === 'READY_TO_CLOSE' ? 'filled' : 'outlined'}
				onClick={handleClick}
				disabled={disabled || updateStatusMutation.isPending}
				icon={
					isPlanned ? undefined : updateStatusMutation.isPending ? (
						<CircularProgress
							size={10}
							color="inherit"
						/>
					) : (
						<FuseSvgIcon size={12}>heroicons-outline:chevron-down</FuseSvgIcon>
					)
				}
				sx={compactChipSx}
			/>
			<Menu
				anchorEl={anchorEl}
				open={open}
				onClose={handleClose}
				elevation={2}
				transformOrigin={{ horizontal: 'left', vertical: 'top' }}
				anchorOrigin={{ horizontal: 'left', vertical: 'bottom' }}
				PaperProps={{
					sx: {
						mt: 0.5,
						borderRadius: '6px',
						minWidth: 130
					}
				}}
			>
				<MenuItem
					onClick={() => handleStatusChange('DRAFT')}
					selected={order.status === 'DRAFT'}
					sx={{ fontSize: '0.75rem', fontWeight: 600 }}
				>
					Borrador
				</MenuItem>
				<MenuItem
					onClick={() => handleStatusChange('APPROVED')}
					selected={order.status === 'APPROVED'}
					sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'info.main' }}
				>
					En servicio
				</MenuItem>
				{/* "Torada retirada" comes from "Retirar torada" and "Diagnosticada" from "Cerrar orden": never by hand. */}
				{canCut && (
				<MenuItem
					onClick={() => handleStatusChange('REJECTED')}
					selected={order.status === 'REJECTED'}
					sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'error.main' }}
				>
					Rechazada
				</MenuItem>
				)}
				{canCut && (
				<MenuItem
					onClick={() => handleStatusChange('CANCELLED')}
					selected={order.status === 'CANCELLED'}
					sx={{ fontSize: '0.75rem', fontWeight: 600 }}
				>
					Cancelada
				</MenuItem>
				)}
			</Menu>
		</>
	);
}

export default ServiceOrdersStatusChip;

import { useState } from 'react';
import { ButtonBase, CircularProgress, Menu, MenuItem } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useUpdateServiceOrderStatus, type ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { toast } from 'sonner';
import StatusTag from '@/components/status-tag/StatusTag';
import { getServiceOrderPhase } from '../../utils/serviceOrderPhase';

/** The statuses this menu sets, as the user reads them. */
const STATUS_LABELS = {
	DRAFT: 'Borrador',
	APPROVED: 'En servicio',
	REJECTED: 'Rechazada',
	CANCELLED: 'Cancelada'
} as const;

type SettableStatus = keyof typeof STATUS_LABELS;

interface ServiceOrdersStatusChipProps {
	order: ServiceOrder;
	disabled?: boolean;
}

export function ServiceOrdersStatusChip({ order, disabled = false }: ServiceOrdersStatusChipProps) {
	// A started order is undone with "Anular orden…" (Servicios), which asks for the reason: the chip
	// only cuts an order that never started.
	const canCut = ['DRAFT', 'PLANNED'].includes(String(order.status).toUpperCase());
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const open = Boolean(anchorEl);
	const updateStatusMutation = useUpdateServiceOrderStatus();

	// A planned order only starts or is cancelled, from its row: no administrative status change.
	const isPlanned = order.status === 'PLANNED';

	const handleClick = (event: React.MouseEvent<HTMLElement>) => {
		if (isPlanned || disabled || updateStatusMutation.isPending) return;
		setAnchorEl(event.currentTarget);
	};

	const handleClose = () => {
		setAnchorEl(null);
	};

	const handleStatusChange = async (status: SettableStatus) => {
		handleClose();
		if (status === order.status) return;

		try {
			await updateStatusMutation.mutateAsync({ id: order.id, status });
			toast.success(`Estado actualizado a ${STATUS_LABELS[status]}`);
		} catch (e: any) {
			toast.error(`Error al actualizar el estado: ${e.response?.data?.message || e.message}`);
		}
	};

	const phase = getServiceOrderPhase(order);

	return (
		<>
			<ButtonBase
				onClick={handleClick}
				disabled={isPlanned || disabled || updateStatusMutation.isPending}
				aria-haspopup={isPlanned ? undefined : 'menu'}
				aria-expanded={isPlanned ? undefined : open}
				sx={{ borderRadius: '6px', '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main' } }}
			>
				<StatusTag
					tone={phase.tone}
					endIcon={
						isPlanned ? undefined : updateStatusMutation.isPending ? (
							<CircularProgress
								size={12}
								color="inherit"
							/>
						) : (
							<FuseSvgIcon size={14}>heroicons-outline:chevron-down</FuseSvgIcon>
						)
					}
				>
					{phase.label}
				</StatusTag>
			</ButtonBase>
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
					sx={{ fontSize: 'data' }}
				>
					{STATUS_LABELS.DRAFT}
				</MenuItem>
				<MenuItem
					onClick={() => handleStatusChange('APPROVED')}
					selected={order.status === 'APPROVED'}
					sx={{ fontSize: 'data' }}
				>
					{STATUS_LABELS.APPROVED}
				</MenuItem>
				{/* "Torada retirada" comes from "Retirar torada" and "Diagnosticada" from "Cerrar orden": never by hand. */}
				{canCut && (
				<MenuItem
					onClick={() => handleStatusChange('REJECTED')}
					selected={order.status === 'REJECTED'}
					sx={{ fontSize: 'data' }}
				>
					{STATUS_LABELS.REJECTED}
				</MenuItem>
				)}
				{canCut && (
				<MenuItem
					onClick={() => handleStatusChange('CANCELLED')}
					selected={order.status === 'CANCELLED'}
					sx={{ fontSize: 'data' }}
				>
					{STATUS_LABELS.CANCELLED}
				</MenuItem>
				)}
			</Menu>
		</>
	);
}

export default ServiceOrdersStatusChip;

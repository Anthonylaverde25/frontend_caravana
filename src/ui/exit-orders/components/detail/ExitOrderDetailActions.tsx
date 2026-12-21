import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Box, Button } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useRecordExitOrderWhatsAppNotification } from '@/features/exit-orders/hooks/useExitOrderMutations';
import { useExitOrderWhatsAppShare } from '@/features/exit-orders/hooks/useExitOrderWhatsAppShare';
import type { ExitOrder } from '@/features/exit-orders/types';
import ShareOrderWhatsAppDialog from '@/components/orders/ShareOrderWhatsAppDialog';

interface ExitOrderDetailActionsProps {
	order: ExitOrder;
	onAddDte: () => void;
	onCancel: () => void;
	onVoidSale: () => void;
}

const actionSx = {
	textTransform: 'none',
	fontWeight: 600,
	borderRadius: '6px'
} as const;

/**
 * Footer action bar of the exit order drawer: edit (while untouched), WhatsApp communication
 * (while firm and open), add DTE, cancel an untouched order, and void a sale animals already left.
 */
export const ExitOrderDetailActions: React.FC<ExitOrderDetailActionsProps> = ({ order, onAddDte, onCancel, onVoidSale }) => {
	const navigate = useNavigate();
	const can = useCan();
	const canEdit = can(Permission.SALES_WRITE);
	const canVoid = can(Permission.SALES_VOID);
	const canExecute = can(Permission.HERD_ORDERS_EXECUTE);
	const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
	const [waEmployeeId, setWaEmployeeId] = useState<number | null>(null);
	const recordWhatsApp = useRecordExitOrderWhatsAppNotification();
	const whatsappShare = useExitOrderWhatsAppShare(order.id, waEmployeeId, isWhatsAppOpen);

	const untouched = order.status === 'ISSUED' && order.exited_count === 0;
	const canAddDte = canExecute && order.exited_count > 0 && order.status !== 'CANCELLED' && !order.without_dte;
	const canShare = order.can_share_whatsapp && (canEdit || canExecute);
	const canVoidSale = canVoid && order.can_void_sale;
	const hasActions = (untouched && (canEdit || canVoid)) || canAddDte || canShare || canVoidSale;

	if (!hasActions) return null;

	const openWhatsApp = () => {
		setWaEmployeeId(order.assignee?.id ?? null);
		setIsWhatsAppOpen(true);
	};

	return (
		<>
			<Box
				sx={{
					p: 2,
					borderTop: '1px solid',
					borderColor: 'divider',
					display: 'flex',
					gap: 1,
					flexWrap: 'wrap'
				}}
			>
				{untouched && canEdit && (
					<Button
						variant="outlined"
						color="inherit"
						startIcon={<FuseSvgIcon size={16}>heroicons-outline:pencil-square</FuseSvgIcon>}
						onClick={() => navigate(`/exit-orders/${order.id}/edit`)}
						sx={actionSx}
					>
						Editar
					</Button>
				)}
				{canShare && (
					<Button
						variant="outlined"
						color="success"
						startIcon={<FuseSvgIcon size={16}>heroicons-outline:chat-bubble-left-right</FuseSvgIcon>}
						onClick={openWhatsApp}
						sx={actionSx}
					>
						Enviar por WhatsApp
					</Button>
				)}
				{canAddDte && (
					<Button
						variant="outlined"
						color="inherit"
						startIcon={<FuseSvgIcon size={16}>heroicons-outline:document-plus</FuseSvgIcon>}
						onClick={onAddDte}
						sx={actionSx}
					>
						Agregar DTE
					</Button>
				)}
				<Box sx={{ flexGrow: 1 }} />
				{canVoidSale && (
					<Button
						variant="outlined"
						color="error"
						startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrow-uturn-left</FuseSvgIcon>}
						onClick={onVoidSale}
						sx={actionSx}
					>
						Anular venta…
					</Button>
				)}
				{untouched && canVoid && (
					<Button
						variant="outlined"
						color="error"
						onClick={onCancel}
						sx={actionSx}
					>
						Anular…
					</Button>
				)}
			</Box>

			<ShareOrderWhatsAppDialog
				open={isWhatsAppOpen}
				subtitle={`Orden de egreso ${order.code}`}
				employeeId={waEmployeeId}
				onEmployeeChange={setWaEmployeeId}
				share={whatsappShare}
				onSent={(employeeId) => recordWhatsApp.mutate({ id: order.id, employee_id: employeeId })}
				onClose={() => setIsWhatsAppOpen(false)}
			/>
		</>
	);
};

export default ExitOrderDetailActions;

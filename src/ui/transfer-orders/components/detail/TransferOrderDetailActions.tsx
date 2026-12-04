import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Box, Button } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useRecordTransferOrderWhatsAppNotification } from '@/features/transfer-orders/hooks/useTransferOrderMutations';
import { useTransferOrderWhatsAppShare } from '@/features/transfer-orders/hooks/useTransferOrderWhatsAppShare';
import type { TransferOrder } from '@/features/transfer-orders/types';
import ShareOrderWhatsAppDialog from '@/components/orders/ShareOrderWhatsAppDialog';

interface TransferOrderDetailActionsProps {
	order: TransferOrder;
	onIssue: () => void;
	onExecute: () => void;
	onCancel: () => void;
	onCloseIncomplete: () => void;
}

const actionSx = { textTransform: 'none', fontWeight: 600, borderRadius: '6px' } as const;

/**
 * Footer actions of the transfer order drawer: preview/issue for drafts, print/WhatsApp/execute
 * for issued orders, plus cancel and close-incomplete actions.
 */
export const TransferOrderDetailActions: React.FC<TransferOrderDetailActionsProps> = ({
	order,
	onIssue,
	onExecute,
	onCancel,
	onCloseIncomplete
}) => {
	const navigate = useNavigate();
	const can = useCan();
	const canWrite = can(Permission.HERD_TRANSFERS_WRITE);
	const canExecute = can(Permission.HERD_ORDERS_EXECUTE);
	const canDiscard =
		order.status === 'DRAFT' ? can(Permission.HERD_TRANSFERS_WRITE) : can(Permission.HERD_TRANSFERS_VOID);
	const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
	const [waEmployeeId, setWaEmployeeId] = useState<number | null>(null);
	const recordWhatsApp = useRecordTransferOrderWhatsAppNotification();
	const whatsappShare = useTransferOrderWhatsAppShare(order.id, waEmployeeId, isWhatsAppOpen);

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
				{order.is_editable && (
					<>
						<Button
							variant="outlined"
							color="inherit"
							startIcon={<FuseSvgIcon size={16}>heroicons-outline:eye</FuseSvgIcon>}
							onClick={() => navigate(`/work-templates/CACT-01?transferOrderId=${order.id}`)}
							sx={actionSx}
						>
							Previsualizar planilla
						</Button>
						<Button
							variant="contained"
							startIcon={<FuseSvgIcon size={16}>heroicons-outline:paper-airplane</FuseSvgIcon>}
							onClick={onIssue}
							sx={{ ...actionSx, boxShadow: 'none' }}
						>
							Emitir…
						</Button>
					</>
				)}
				{order.is_open && (
					<>
						<Button
							variant="outlined"
							color="inherit"
							startIcon={<FuseSvgIcon size={16}>heroicons-outline:printer</FuseSvgIcon>}
							onClick={() => navigate(`/work-templates/CACT-01?transferOrderId=${order.id}`)}
							sx={actionSx}
						>
							{order.printed_at ? 'Reimprimir planilla' : 'Imprimir planilla'}
						</Button>
						{order.can_share_whatsapp && (canWrite || canExecute) && (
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
						<Button
							variant="contained"
							startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrows-right-left</FuseSvgIcon>}
							onClick={onExecute}
							sx={{ ...actionSx, boxShadow: 'none' }}
						>
							Ejecutar orden
						</Button>
					</>
				)}
				<Box sx={{ flexGrow: 1 }} />
				{(order.status === 'ISSUED' || order.status === 'DRAFT') && canDiscard && (
					<Button
						variant="outlined"
						color="error"
						onClick={onCancel}
						sx={actionSx}
					>
						{order.status === 'DRAFT' ? 'Descartar borrador…' : 'Anular…'}
					</Button>
				)}
				{order.status === 'PARTIAL' && (
					<Button
						variant="outlined"
						color="warning"
						onClick={onCloseIncomplete}
						sx={actionSx}
					>
						Cerrar incompleta…
					</Button>
				)}
			</Box>

			<ShareOrderWhatsAppDialog
				open={isWhatsAppOpen}
				subtitle={`Orden de traslado ${order.code}`}
				employeeId={waEmployeeId}
				onEmployeeChange={setWaEmployeeId}
				share={whatsappShare}
				onSent={(employeeId) => recordWhatsApp.mutate({ id: order.id, employee_id: employeeId })}
				onClose={() => setIsWhatsAppOpen(false)}
			/>
		</>
	);
};

export default TransferOrderDetailActions;

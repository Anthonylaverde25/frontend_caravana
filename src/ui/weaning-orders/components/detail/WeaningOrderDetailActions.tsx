import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Box, Button } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useRecordWeaningOrderWhatsAppNotification } from '@/features/weaning-orders/hooks/useWeaningOrderMutations';
import { useWeaningOrderWhatsAppShare } from '@/features/weaning-orders/hooks/useWeaningOrderWhatsAppShare';
import type { WeaningOrder } from '@/features/weaning-orders/types';
import ShareOrderWhatsAppDialog from '@/components/orders/ShareOrderWhatsAppDialog';
import { sheetUrl } from '../weaningOrderFormat';
import { startFromDraft } from '../../hooks/useWeaningOrderForm';

interface WeaningOrderDetailActionsProps {
	order: WeaningOrder;
	onIssue: () => void;
	onExecute: () => void;
	onCancel: () => void;
	onCloseIncomplete: () => void;
}

const actionSx = { textTransform: 'none', fontWeight: 600, borderRadius: '6px' } as const;

/**
 * Footer actions of the weaning order drawer: edit/preview/issue for drafts, print/WhatsApp/execute
 * for open orders, plus cancel and close-incomplete actions.
 */
export const WeaningOrderDetailActions: React.FC<WeaningOrderDetailActionsProps> = ({
	order,
	onIssue,
	onExecute,
	onCancel,
	onCloseIncomplete
}) => {
	const navigate = useNavigate();
	const can = useCan();
	const canWrite = can(Permission.BREEDING_WEANING_WRITE);
	// Discarding a draft is preparing it; cancelling an issued order is voiding it (not the foreman).
	const canDiscard =
		order.status === 'DRAFT' ? can(Permission.BREEDING_WEANING_WRITE) : can(Permission.BREEDING_WEANING_VOID);
	const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
	const [waEmployeeId, setWaEmployeeId] = useState<number | null>(null);
	const recordWhatsApp = useRecordWeaningOrderWhatsAppNotification();
	const whatsappShare = useWeaningOrderWhatsAppShare(order.id, waEmployeeId, isWhatsAppOpen);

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
							startIcon={<FuseSvgIcon size={16}>heroicons-outline:pencil-square</FuseSvgIcon>}
							onClick={() => navigate('/weaning-orders/new', { state: startFromDraft(order) })}
							sx={actionSx}
						>
							Seguir armando
						</Button>
						<Button
							variant="outlined"
							color="inherit"
							startIcon={<FuseSvgIcon size={16}>heroicons-outline:eye</FuseSvgIcon>}
							onClick={() => navigate(sheetUrl(order.id))}
							sx={actionSx}
						>
							Previsualizar planilla
						</Button>
						<Button
							variant="contained"
							disableElevation
							onClick={onIssue}
							sx={actionSx}
						>
							Emitir
						</Button>
					</>
				)}
				{order.is_open && (
					<>
						<Button
							variant="outlined"
							color="inherit"
							startIcon={<FuseSvgIcon size={16}>heroicons-outline:printer</FuseSvgIcon>}
							onClick={() => navigate(sheetUrl(order.id))}
							sx={actionSx}
						>
							{order.printed_at ? 'Reimprimir planilla' : 'Imprimir planilla'}
						</Button>
						{order.can_share_whatsapp && canWrite && (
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
							disableElevation
							startIcon={<FuseSvgIcon size={16}>heroicons-outline:check-circle</FuseSvgIcon>}
							onClick={onExecute}
							sx={actionSx}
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
				subtitle={`Orden de destete ${order.code}`}
				employeeId={waEmployeeId}
				onEmployeeChange={setWaEmployeeId}
				share={whatsappShare}
				onSent={(employeeId) => recordWhatsApp.mutate({ id: order.id, employee_id: employeeId })}
				onClose={() => setIsWhatsAppOpen(false)}
			/>
		</>
	);
};

export default WeaningOrderDetailActions;

import React, { useState } from 'react';
import { Box, Button } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ShareOrderWhatsAppDialog from '@/components/orders/ShareOrderWhatsAppDialog';
import { Permission } from '@/core/access/permissions';
import type { WeighingOrder } from '@/core/weighing/domain/entities/Weighing';
import { useCan } from '@/features/access/useCan';
import { useRecordWeighingOrderWhatsAppNotification } from '@/features/weighing/hooks/useWeighingOrderMutations';
import { useWeighingOrderWhatsAppShare } from '@/features/weighing/hooks/useWeighingOrderWhatsAppShare';

interface WeighingOrderDetailActionsProps {
	order: WeighingOrder;
}

const actionSx = { textTransform: 'none', fontWeight: 600, borderRadius: '6px' } as const;

/**
 * Footer actions of the weighing order detail drawer: WhatsApp delegation for firm, still-open
 * weighing orders. Drafts, executed, closed, and cancelled orders never show the share action.
 */
export const WeighingOrderDetailActions: React.FC<WeighingOrderDetailActionsProps> = ({ order }) => {
	const can = useCan();
	const canCommunicate =
		order.can_share_whatsapp && (can(Permission.HERD_WEIGHINGS_WRITE) || can(Permission.HERD_ORDERS_EXECUTE));
	const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
	const [waEmployeeId, setWaEmployeeId] = useState<number | null>(null);
	const recordWhatsApp = useRecordWeighingOrderWhatsAppNotification();
	const whatsappShare = useWeighingOrderWhatsAppShare(order.id, waEmployeeId, isWhatsAppOpen);

	if (!canCommunicate) {
		return null;
	}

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
				<Button
					variant="outlined"
					color="success"
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:chat-bubble-left-right</FuseSvgIcon>}
					onClick={openWhatsApp}
					sx={actionSx}
				>
					Enviar por WhatsApp
				</Button>
			</Box>

			<ShareOrderWhatsAppDialog
				open={isWhatsAppOpen}
				subtitle={`Orden de pesaje ${order.code}`}
				employeeId={waEmployeeId}
				onEmployeeChange={setWaEmployeeId}
				share={whatsappShare}
				onSent={(employeeId) => recordWhatsApp.mutate({ id: order.id, employee_id: employeeId })}
				onClose={() => setIsWhatsAppOpen(false)}
			/>
		</>
	);
};

export default WeighingOrderDetailActions;

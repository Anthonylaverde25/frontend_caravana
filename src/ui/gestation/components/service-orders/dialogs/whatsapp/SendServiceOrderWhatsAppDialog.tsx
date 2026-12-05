import { useEffect, useState } from 'react';
import ShareOrderWhatsAppDialog from '@/components/orders/ShareOrderWhatsAppDialog';
import {
	type ServiceOrder,
	useRecordServiceOrderWhatsAppNotification,
} from '@/features/gestation/hooks/useServiceOrders';
import { useServiceOrderWhatsAppShare } from '@/features/gestation/hooks/useServiceOrderWhatsAppShare';

interface SendServiceOrderWhatsAppDialogProps {
	open: boolean;
	order: ServiceOrder;
	batchName: string;
	onClose: () => void;
}

/**
 * Wraps the shared WhatsApp delegation dialog for a service order: preselects the assigned staff
 * member, previews/edits the order summary, and records the notification timestamp on send.
 */
export default function SendServiceOrderWhatsAppDialog({
	open,
	order,
	batchName,
	onClose,
}: SendServiceOrderWhatsAppDialogProps) {
	const [employeeId, setEmployeeId] = useState<number | null>(order.assignee?.id ?? null);
	const share = useServiceOrderWhatsAppShare(order.id, employeeId, open);
	const recordWhatsApp = useRecordServiceOrderWhatsAppNotification();

	useEffect(() => {
		if (open) {
			setEmployeeId(order.assignee?.id ?? null);
		}
	}, [open, order.id, order.assignee?.id]);

	return (
		<ShareOrderWhatsAppDialog
			open={open}
			title={`Enviar orden por WhatsApp · ${order.code}`}
			subtitle={batchName}
			employeeId={employeeId}
			onEmployeeChange={setEmployeeId}
			share={share}
			onSent={(recipientId) => recordWhatsApp.mutate({ id: order.id, employee_id: recipientId })}
			onClose={onClose}
		/>
	);
}

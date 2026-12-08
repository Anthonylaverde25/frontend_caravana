import { useEffect, useState } from 'react';
import ShareOrderWhatsAppDialog from '@/components/orders/ShareOrderWhatsAppDialog';
import {
	useRecordTaskWhatsAppNotification,
	useTaskWhatsAppShare
} from '@/features/tasks/hooks/useTaskWhatsAppShare';
import type { CompanyTask } from '@/features/tasks/types';

interface ShareTaskWhatsAppDialogProps {
	task: CompanyTask | null;
	onClose: () => void;
}

/**
 * Thin container adapting ShareOrderWhatsAppDialog for company tasks: preselects the task's
 * assigned staff member, builds the message on the server, opens WhatsApp, and logs the notice.
 */
export default function ShareTaskWhatsAppDialog({ task, onClose }: ShareTaskWhatsAppDialogProps) {
	const open = task !== null;
	const [employeeId, setEmployeeId] = useState<number | null>(task?.assignee?.id ?? null);

	useEffect(() => {
		setEmployeeId(task?.assignee?.id ?? null);
	}, [task]);

	const share = useTaskWhatsAppShare(task?.id ?? null, employeeId, open);
	const recordNotification = useRecordTaskWhatsAppNotification();

	const subtitle = task
		? task.description.length > 72
			? `${task.description.slice(0, 72)}…`
			: task.description
		: undefined;

	return (
		<ShareOrderWhatsAppDialog
			open={open}
			title="Notificar tarea por WhatsApp"
			subtitle={subtitle}
			employeeId={employeeId}
			onEmployeeChange={setEmployeeId}
			share={share}
			onSent={(sentEmployeeId) => {
				if (!task) return;
				recordNotification.mutate({ taskId: task.id, employeeId: sentEmployeeId });
			}}
			onClose={onClose}
		/>
	);
}

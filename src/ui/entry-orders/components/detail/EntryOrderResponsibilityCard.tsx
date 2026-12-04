import React from 'react';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import { useAssignEntryOrder } from '@/features/entry-orders/hooks/useEntryOrderMutations';
import type { EntryOrder } from '@/features/entry-orders/types';
import OrderResponsibilityCard from '@/components/orders/OrderResponsibilityCard';

interface EntryOrderResponsibilityCardProps {
	order: EntryOrder;
}

/** Thin wrapper connecting EntryOrder state and permissions to the shared OrderResponsibilityCard. */
export const EntryOrderResponsibilityCard: React.FC<EntryOrderResponsibilityCardProps> = ({ order }) => {
	const can = useCan();
	const assign = useAssignEntryOrder();
	const canAssign = order.is_open && (can(Permission.PURCHASES_WRITE) || can(Permission.HERD_ORDERS_EXECUTE));

	return (
		<OrderResponsibilityCard
			assignee={order.assignee}
			legacyResponsable={order.responsable}
			completedBy={order.completed_by}
			lastNotified={order.last_notified}
			canAssign={canAssign}
			isAssigning={assign.isPending}
			onAssign={(employeeId) => assign.mutate({ id: order.id, employee_id: employeeId })}
		/>
	);
};

export default EntryOrderResponsibilityCard;

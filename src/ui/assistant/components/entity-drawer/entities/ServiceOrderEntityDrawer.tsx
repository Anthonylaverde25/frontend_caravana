import { useBatch } from '@/features/batches/hooks/useBatch';
import { useServiceOrder, firstServedBatchId, orderBatchLabel } from '@/features/gestation/hooks/useServiceOrders';
import ServiceOrderDiagnosisPanel from '@/ui/gestation/components/service-order-drawer/ServiceOrderDiagnosisPanel';
import ServiceOrderObservations from '@/ui/gestation/components/service-order-drawer/ServiceOrderObservations';
import { ServiceOrderStatusCard } from '@/ui/gestation/components/service-order-drawer/ServiceOrderStatusCard';
import EntityDrawerShell from '../EntityDrawerShell';
import type { EntityDrawerProps } from './entityDrawerProps';

/** A service order's status and tacto progress; bulls and rounds are worked from its own drawer. */
export function ServiceOrderEntityDrawer({ id, label, open, onClose, onNavigate }: EntityDrawerProps) {
	const { data: order, isLoading, isError } = useServiceOrder(id);
	const { data: batch } = useBatch(firstServedBatchId(order) ?? undefined);

	return (
		<EntityDrawerShell
			open={open}
			onClose={onClose}
			icon="lucide:clipboard-check"
			codeTitle
			title={order?.code ?? label ?? 'Orden de servicio'}
			subtitle={
				order ? `Orden de servicio · lote ${orderBatchLabel(order)}` : undefined
			}
			isLoading={isLoading}
			isError={isError}
			screen={{
				route: `/gestation/services/conventional?orderId=${id}`,
				label: 'Abrir en servicios y tacto'
			}}
			onNavigate={onNavigate}
		>
			{order && (
				<>
					<ServiceOrderStatusCard
						order={order}
						batch={batch ?? null}
					/>
					<ServiceOrderDiagnosisPanel
						order={order}
						readOnly
					/>
					<ServiceOrderObservations observations={order.observations} />
				</>
			)}
		</EntityDrawerShell>
	);
}

export default ServiceOrderEntityDrawer;

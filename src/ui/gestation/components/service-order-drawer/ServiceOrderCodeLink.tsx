import { useState, type MouseEvent } from 'react';
import { Link } from '@mui/material';
import { useCompany } from '@/contexts/CompanyContext';
import { useServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import ServiceOrderDetailDrawer from './ServiceOrderDetailDrawer';

interface ServiceOrderPeekDrawerProps {
	orderId: number;
	onClose: () => void;
}

/** The order's detail, to look only, drawn over the dialog that opened it. */
function ServiceOrderPeekDrawer({ orderId, onClose }: ServiceOrderPeekDrawerProps) {
	const { activeCompanyId } = useCompany();
	const { data: order = null } = useServiceOrder(orderId);
	const { data: caravans = [] } = useCaravans(activeCompanyId, 'own');

	return (
		<ServiceOrderDetailDrawer
			open
			onClose={onClose}
			order={order}
			caravans={caravans}
			readOnly
			stacked
		/>
	);
}

interface ServiceOrderCodeLinkProps {
	orderId: number;
	code: string;
}

/**
 * An order code inside a confirmation: a click opens the order's detail, read only, without leaving
 * the dialog. It never toggles the control whose label holds it.
 */
export default function ServiceOrderCodeLink({ orderId, code }: ServiceOrderCodeLinkProps) {
	const [open, setOpen] = useState(false);

	const show = (e: MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();
		setOpen(true);
	};

	return (
		<>
			<Link
				component="button"
				type="button"
				onClick={show}
				sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 'inherit', verticalAlign: 'baseline' }}
			>
				{code}
			</Link>
			{open && (
				<ServiceOrderPeekDrawer
					orderId={orderId}
					onClose={() => setOpen(false)}
				/>
			)}
		</>
	);
}

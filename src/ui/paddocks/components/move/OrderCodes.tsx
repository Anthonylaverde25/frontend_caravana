import { Fragment } from 'react';
import ServiceOrderCodeLink from '@/ui/gestation/components/service-order-drawer/ServiceOrderCodeLink';

interface OrderCodesProps {
	services: { orderId: number; code: string }[];
	/** Between the last two codes. */
	last?: string;
}

/** Order codes of a confirmation, each one opening its order's detail. */
export default function OrderCodes({ services, last = ', ' }: OrderCodesProps) {
	return (
		<>
			{services.map((s, i) => (
				<Fragment key={s.orderId}>
					{i > 0 && (i === services.length - 1 ? last : ', ')}
					<ServiceOrderCodeLink
						orderId={s.orderId}
						code={s.code}
					/>
				</Fragment>
			))}
		</>
	);
}

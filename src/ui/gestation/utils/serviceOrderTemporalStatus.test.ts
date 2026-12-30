import { expect, it } from 'vitest';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { computeServiceOrderTemporalStatus } from './serviceOrderTemporalStatus';

const order = (status: string) =>
	({ status, planned_start_date: '2026-01-10', actual_start_date: '2026-01-10' }) as ServiceOrder;

it('a cancelled order counts no days of service and warns of nothing', () => {
	const cancelled = computeServiceOrderTemporalStatus(order('CANCELLED'));

	expect(cancelled).toMatchObject({ label: 'Cancelada', daysInService: null, isOverdue: false, isClosingSoon: false });
	expect(computeServiceOrderTemporalStatus(order('REJECTED')).label).toBe('Rechazada');
	expect(computeServiceOrderTemporalStatus(order('APPROVED')).isOverdue).toBe(true);
});

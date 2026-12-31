import { afterEach, expect, it, vi } from 'vitest';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { computeServiceOrderTemporalStatus } from './serviceOrderTemporalStatus';

afterEach(() => vi.useRealTimers());

const order = (status: string) =>
	({ status, planned_start_date: '2026-01-10', actual_start_date: '2026-01-10' }) as ServiceOrder;

it('a cancelled order counts no days of service and warns of nothing', () => {
	const cancelled = computeServiceOrderTemporalStatus(order('CANCELLED'));

	expect(cancelled).toMatchObject({ label: 'Anulada', daysInService: null, isOverdue: false, isClosingSoon: false });
	expect(computeServiceOrderTemporalStatus(order('REJECTED')).label).toBe('Rechazada');
	expect(computeServiceOrderTemporalStatus(order('APPROVED')).isOverdue).toBe(true);
});

it('counts the days against the window of the order, by calendar day', () => {
	vi.useFakeTimers();
	const running = {
		status: 'APPROVED',
		planned_start_date: '2027-01-05',
		actual_start_date: '2026-12-30',
		planned_end_date: '2027-04-09'
	} as ServiceOrder;

	vi.setSystemTime(new Date(2026, 11, 30, 22, 0));
	expect(computeServiceOrderTemporalStatus(running)).toMatchObject({
		label: 'Día 0 de 100 (Faltan 100d)',
		shortLabel: '0d / 100d'
	});

	vi.setSystemTime(new Date(2027, 0, 9, 1, 0));
	expect(computeServiceOrderTemporalStatus(running).label).toBe('Día 10 de 100 (Faltan 90d)');

	vi.setSystemTime(new Date(2027, 1, 10, 9, 0));
	const short = computeServiceOrderTemporalStatus({ ...running, planned_end_date: '2027-02-10' });
	expect(short).toMatchObject({ isOverdue: true, label: 'Ventana de 42d cumplida: Retiro de toros requerido' });
});

it('asks for the withdrawal at the planned end, also when it is beyond the recommended 90 days', () => {
	vi.useFakeTimers();
	const long = {
		status: 'APPROVED',
		planned_start_date: '2026-01-10',
		actual_start_date: '2026-01-10',
		planned_end_date: '2026-05-10'
	} as ServiceOrder;

	// Day 95 of 120.
	vi.setSystemTime(new Date(2026, 3, 15, 9, 0));
	expect(computeServiceOrderTemporalStatus(long)).toMatchObject({
		statusKind: 'ON_TRACK',
		label: 'Día 95 de 120 (Faltan 25d)'
	});

	vi.setSystemTime(new Date(2026, 4, 5, 9, 0));
	expect(computeServiceOrderTemporalStatus(long).isClosingSoon).toBe(true);

	vi.setSystemTime(new Date(2026, 4, 10, 9, 0));
	expect(computeServiceOrderTemporalStatus(long)).toMatchObject({
		isOverdue: true,
		label: 'Ventana de 120d cumplida: Retiro de toros requerido'
	});
});

it('without a planned end, asks for the withdrawal at the 90 days', () => {
	vi.useFakeTimers();

	vi.setSystemTime(new Date(2026, 3, 9, 9, 0));
	expect(computeServiceOrderTemporalStatus(order('APPROVED')).isOverdue).toBe(false);

	vi.setSystemTime(new Date(2026, 3, 10, 9, 0));
	expect(computeServiceOrderTemporalStatus(order('APPROVED'))).toMatchObject({
		isOverdue: true,
		label: 'Ventana de 90d cumplida: Retiro de toros requerido'
	});
});

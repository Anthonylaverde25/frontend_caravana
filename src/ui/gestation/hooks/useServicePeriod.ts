import { useCallback, useState } from 'react';
import { servicePeriod, withEnd, withStart } from '@/core/service-orders/domain/rules/servicePeriod';

/**
 * Start and planned end of a service. An end of a usual length (60 or 90 days) moves with the start;
 * one the user wrote stays where it is.
 */
export function useServicePeriod(initialStart: string, initialEnd: string) {
	const [period, setPeriod] = useState(() => servicePeriod(initialStart, initialEnd));

	const setStart = useCallback((start: string) => setPeriod((prev) => withStart(prev, start)), []);
	const setEnd = useCallback((end: string) => setPeriod((prev) => withEnd(prev, end)), []);
	const reset = useCallback(
		(start: string, end: string, follows = true) => setPeriod(servicePeriod(start, end, follows)),
		[]
	);

	return { start: period.start, end: period.end, setStart, setEnd, reset };
}

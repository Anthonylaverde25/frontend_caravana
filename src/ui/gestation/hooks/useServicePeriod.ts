import { useCallback, useState } from 'react';
import { addDays, format } from 'date-fns';

/** The usual lengths of a service, in days. */
export const SERVICE_DURATIONS = [60, 90];

export const addDaysToDay = (day: string, days: number): string =>
	format(addDays(new Date(`${day}T12:00:00`), days), 'yyyy-MM-dd');

const usualDuration = (start: string, end: string): number | null =>
	start && end ? (SERVICE_DURATIONS.find((days) => addDaysToDay(start, days) === end) ?? null) : null;

interface ServicePeriod {
	start: string;
	end: string;
	/** Length the end keeps when the start changes; null once the user wrote an end of their own. */
	days: number | null;
	/** False for a service that already happened: its end is a fact, not a plan. */
	follows: boolean;
}

/**
 * Start and planned end of a service. An end of a usual length (60 or 90 days) moves with the start;
 * one the user wrote stays where it is.
 */
export function useServicePeriod(initialStart: string, initialEnd: string) {
	const [period, setPeriod] = useState<ServicePeriod>(() => ({
		start: initialStart,
		end: initialEnd,
		days: usualDuration(initialStart, initialEnd),
		follows: true
	}));

	const setStart = useCallback((start: string) => {
		setPeriod((prev) => ({
			...prev,
			start,
			end: start && prev.follows && prev.days !== null ? addDaysToDay(start, prev.days) : prev.end
		}));
	}, []);

	const setEnd = useCallback((end: string) => {
		setPeriod((prev) => ({ ...prev, end, days: usualDuration(prev.start, end) }));
	}, []);

	const reset = useCallback((start: string, end: string, follows = true) => {
		setPeriod({ start, end, days: usualDuration(start, end), follows });
	}, []);

	return { start: period.start, end: period.end, setStart, setEnd, reset };
}

import { addDays, format } from 'date-fns';

/** The usual lengths of a service, in days. */
export const SERVICE_DURATIONS = [60, 90];

export const addDaysToDay = (day: string, days: number): string =>
	format(addDays(new Date(`${day}T12:00:00`), days), 'yyyy-MM-dd');

const usualDuration = (start: string, end: string): number | null =>
	start && end ? (SERVICE_DURATIONS.find((days) => addDaysToDay(start, days) === end) ?? null) : null;

/** Start and planned end of a service. */
export interface ServicePeriod {
	start: string;
	end: string;
	/** Length the end keeps when the start changes; null once the user wrote an end of their own. */
	days: number | null;
	/** False for a service that already happened: its end is a fact, not a plan. */
	follows: boolean;
}

export const servicePeriod = (start: string, end: string, follows = true): ServicePeriod => ({
	start,
	end,
	days: usualDuration(start, end),
	follows
});

/** An end of a usual length moves with the start; one the user wrote stays where it is. */
export const withStart = (period: ServicePeriod, start: string): ServicePeriod => ({
	...period,
	start,
	end: start && period.follows && period.days !== null ? addDaysToDay(start, period.days) : period.end
});

export const withEnd = (period: ServicePeriod, end: string): ServicePeriod => ({
	...period,
	end,
	days: usualDuration(period.start, end)
});

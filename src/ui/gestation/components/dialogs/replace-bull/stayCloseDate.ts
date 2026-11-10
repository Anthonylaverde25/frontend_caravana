/**
 * The day a bull's stay in a service closes (replacement or retirement). Mirrors the backend guard
 * ServiceBullRetirement::assertStayClosesOn, which stays the authority: it also checks the last
 * movement of the bulls involved.
 */

const pad = (n: number) => String(n).padStart(2, '0');

/** Now in local time, as a datetime-local value (toISOString would give the UTC day). */
export function localDateTimeNow(): string {
	const now = new Date();

	return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

const dayLabel = (isoDay: string) => isoDay.split('-').reverse().join('/');

/** Why the date cannot close the stay, or null when it can. */
export function stayCloseDateError(value: string, joinedAt?: string | null): string | null {
	const day = value.slice(0, 10);

	if (!day) return 'Indicá la fecha.';

	if (day > localDateTimeNow().slice(0, 10)) return `La fecha ${dayLabel(day)} es futura.`;

	const joinedDay = joinedAt?.slice(0, 10);

	if (joinedDay && day < joinedDay) {
		return `La fecha ${dayLabel(day)} es anterior a la entrada del toro al servicio (${dayLabel(joinedDay)}).`;
	}

	return null;
}

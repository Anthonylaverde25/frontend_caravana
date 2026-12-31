import { formatShortDay, isFutureDay } from './orderSheetDates';

interface WithdrawnOrder {
	batches?: { batch_id: number; batch_name: string | null }[];
	female_exposures?: { exposed_from: string | null; exposed_until: string | null; exposed_batch_id?: number | null }[];
	male_details?: { male_caravan_id: number; identification?: string | null; status: string; joined_at?: string | null }[];
}

/** The day each one still in the service entered it: the females by batch, the bulls one by one. */
function entriesOf(order: WithdrawnOrder): Map<string, string> {
	const names = new Map((order.batches ?? []).map((batch) => [batch.batch_id, batch.batch_name]));
	const entries = new Map<string, string>();
	(order.female_exposures ?? []).forEach((female) => {
		const day = female.exposed_from?.slice(0, 10);

		if (!day || female.exposed_until) return;

		const batch = names.get(female.exposed_batch_id ?? 0);
		const who = batch ? `hembras de ${batch}` : 'hembras';
		const last = entries.get(who);
		entries.set(who, last && last > day ? last : day);
	});
	(order.male_details ?? []).forEach((bull) => {
		if (bull.joined_at && bull.status === 'ACTIVE') {
			entries.set(`el toro ${bull.identification ?? `#${bull.male_caravan_id}`}`, bull.joined_at.slice(0, 10));
		}
	});

	return entries;
}

/** The first day the bulls can leave the service: the one its last batch or bull entered. */
export function firstWithdrawalDay(order: WithdrawnOrder | null): string | null {
	const days = order ? [...entriesOf(order).values()] : [];

	return days.length > 0 ? days.sort()[days.length - 1] : null;
}

/** Why the bulls cannot leave on that day, or null. The server holds the same rule. */
export function withdrawalDayProblem(order: WithdrawnOrder | null, day: string): string | null {
	if (order && day && isFutureDay(day)) {
		return `La fecha ${formatShortDay(day)} es futura: la torada sale del servicio el día en que efectivamente se la retira.`;
	}

	const later = order && day ? [...entriesOf(order)].filter(([, entered]) => entered > day) : [];

	if (later.length === 0) return null;

	const entered = later.map(([who, on]) => `${who} (${formatShortDay(on)})`).join(', ');

	return `Los toros no pueden salir el ${formatShortDay(day)}: después de ese día entraron al servicio ${entered}. La fecha de retiro puede ser desde el ${formatShortDay(firstWithdrawalDay(order) as string)}.`;
}

import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { ReplaceBullPayload, RetireBullPayload } from '../entities/ServiceOrderPayloads';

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

/** Where a bull can go: an own active batch, never one the order serves. */
export const exitDestinations = (batches: Batch[], servedBatchIds: number[]): Batch[] =>
	batches.filter(
		(batch) => batch.isActive() && !batch.provider_id && !batch.is_system && !servedBatchIds.includes(batch.id)
	);

/** A bull that leaves alive needs a batch to go to. */
export const exitLacksDestination = (reason: string, destinationBatchId: number | null): boolean =>
	reason !== 'DEATH' && destinationBatchId === null;

interface BullExit {
	/** Day and time he left. */
	leftAt: string;
	reason: string;
	destinationBatchId: number | null;
	notes: string;
}

const destinationOf = (exit: BullExit) => (exit.reason === 'DEATH' ? null : exit.destinationBatchId);

export const retirementOf = (bullId: number, exit: BullExit): RetireBullPayload => ({
	male_caravan_id: bullId,
	retirement_date: exit.leftAt,
	reason: exit.reason,
	destination_batch_id: destinationOf(exit),
	notes: exit.notes.trim() || null
});

export const replacementOf = (bullId: number, replacementId: number, exit: BullExit): ReplaceBullPayload => ({
	retired_male_caravan_id: bullId,
	replacement_male_caravan_id: replacementId,
	replacement_date: exit.leftAt,
	reason: exit.reason,
	destination_batch_id: destinationOf(exit),
	notes: exit.notes.trim() || null
});

interface OrderAnimals {
	male_caravan_ids: number[];
	all_male_caravan_ids?: number[];
	female_caravan_ids: number[];
	female_exposures?: { female_caravan_id: number; reproductive_status?: string }[];
}

/** The females still in the service: the ones the replacement will serve. */
export const femalesStillInService = (order: OrderAnimals): number[] =>
	order.female_exposures && order.female_exposures.length > 0
		? order.female_exposures
				.filter((exposure) => exposure.reproductive_status !== 'EXITED')
				.map((exposure) => exposure.female_caravan_id)
		: (order.female_caravan_ids ?? []);

/** Never offered as his replacement: every bull that was in the order, and himself. */
export const bullsAlreadyInOrder = (order: OrderAnimals, bullId: number): number[] => [
	...new Set([...(order.all_male_caravan_ids ?? order.male_caravan_ids ?? []), bullId])
];

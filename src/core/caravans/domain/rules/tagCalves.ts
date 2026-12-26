import type { TagCalvesPayload } from '../entities/UntaggedCalf';
import { type EventRefusal, refusedAnimals, type RefusedAnimals } from './refusedAnimals';

/** What the user typed per calf: its new tag, by calf id. */
export type TagCalvesValues = Record<number, string>;

/** The server's objections by calf id, from keys like "items.3.identification". */
export type TagCalvesErrors = Record<number, string[]>;

export const today = (): string => new Date().toISOString().slice(0, 10);

/** Only the rows with a tag go: the rest keep waiting, so a load may be partial. */
export function buildTagCalvesPayload(values: TagCalvesValues, taggedAt: string): TagCalvesPayload {
	return {
		tagged_at: taggedAt,
		items: Object.entries(values)
			.map(([id, tag]) => ({ caravan_id: Number(id), identification: tag.trim() }))
			.filter((item) => item.identification !== '')
	};
}

export const tagCalvesProblem = (payload: TagCalvesPayload): string | null =>
	payload.items.length === 0 ? 'Escribí la caravana de al menos una cría.' : null;

/** What the server objected to: on the row of each calf, and what is said above the sheet. */
export function tagCalvesRefusal(refusal: EventRefusal, sent: TagCalvesPayload): RefusedAnimals {
	const { byAnimal, general } = refusedAnimals(
		refusal.fieldErrors,
		/^items\.(\d+)\./,
		(index) => sent.items[index]?.caravan_id
	);

	return { byAnimal, general: general.length > 0 ? general : [refusal.reason ?? 'No se pudo caravanear.'] };
}

import type { ServiceClosureBullAction } from '../entities/Closing';

/** The own batch of a bull in service, which he does not leave while he serves. */
export interface BullHome {
	bullId: number;
	identification: string;
	batchId: number | null;
	batchName: string | null;
}

export const BULLS_APART =
	'Los toros son de lotes distintos: su traslado no se puede programar desde acá. Trasladalos ahora, o dejalos en el lote y programá después el de cada uno.';

/** The bulls belong to more than one batch: a scheduled transfer leaves from a single one. */
export function bullsApart(homes: BullHome[]): boolean {
	return new Set(homes.map((bull) => bull.batchId).filter((id) => id !== null)).size > 1;
}

/** The batch every bull came from, when it is the same one and still takes them; otherwise null. */
export function sharedHome(homes: BullHome[], offeredIds: number[]): number | null {
	const [first] = homes;

	if (!first || first.batchId === null || !offeredIds.includes(first.batchId)) return null;

	return homes.every((home) => home.batchId === first.batchId) ? first.batchId : null;
}

/**
 * Where the bulls go at the closing: what the user chose or, when they leave now, the batch they
 * came from. A scheduled transfer never goes there: they are still counted in it, so there would be
 * nothing to transfer.
 */
export function bullDestination(
	action: ServiceClosureBullAction | null,
	chosen: number | null,
	home: number | null
): number | null {
	if (action === 'SCHEDULE') return chosen === home ? null : chosen;

	return chosen ?? (action === 'MOVE_NOW' ? home : null);
}

/**
 * One destination per bull, for the ones leaving now that did not come from the same batch: his own
 * while no other was chosen, null when it is not known. Undefined when one destination serves all.
 */
export function destinationPerBull(
	action: ServiceClosureBullAction | null,
	homes: BullHome[],
	offeredIds: number[],
	chosen: Record<number, number | null> = {}
): Record<number, number | null> | undefined {
	const own = (bull: BullHome) => (bull.batchId !== null && offeredIds.includes(bull.batchId) ? bull.batchId : null);
	const differ =
		homes.length > 1 && sharedHome(homes, offeredIds) === null && homes.some((bull) => own(bull) !== null);

	if (action !== 'MOVE_NOW' || !differ) return undefined;

	return Object.fromEntries(homes.map((bull) => [bull.bullId, chosen[bull.bullId] ?? own(bull)]));
}

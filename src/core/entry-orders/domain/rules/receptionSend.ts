import type { EntryOrderDestinationPayload } from '../entities/EntryOrder';
import type { ReceivedAnimalPayload, ReceivePayload } from '../entities/EntryOrderPayloads';
import type { ReceptionBatch } from './receptionDestinations';
import { batchIdOfKey } from './receptionDestinations';
import { type HeadsByBatch, type MissingFate, type ReceptionHeads, splitBatchesOf, splitHeads } from './receptionHeads';

/** What was written about a reception, besides its caravans. */
export interface WrittenReception {
	dteId: number;
	/** The day it happened. */
	receivedAt: string;
	heads: ReceptionHeads;
	/** Rows with something written but no caravan. */
	untagged: number;
	/** A registration: nothing of the DTE stays in transit. */
	allTagged: boolean;
	missingFate: MissingFate;
	missingReason: string;
	note: string;
	triNumber: string | null;
	/** The batches the head can go to, and the head written for each. */
	batches: ReceptionBatch[];
	headsByBatch: Record<string, string>;
	completedByEmployeeId: number | null;
}

/** Where the head go, as decided at this reception. */
export interface ReceptionPlan {
	/** Another batch than the plan's, for this reception only. */
	oneOff: boolean;
	/** The order's distribution from now on. */
	sendsPlan: boolean;
	rules: EntryOrderDestinationPayload[];
	reason: string;
}

/** What a reception lacks, and beside which field it is told. */
export interface ReceptionProblem {
	at: 'header' | 'heads' | 'split';
	message: string;
}

const inHeader = (message: string): ReceptionProblem => ({ at: 'header', message });

const caravanProblemOf = (reception: WrittenReception): ReceptionProblem | null => {
	const { heads, allTagged, missingFate, missingReason } = reception;
	const { identifying, caravans, expected, missing } = heads;

	if (caravans === 0)
		return inHeader(
			identifying
				? 'Cargá la caravana de al menos una de las cabezas recibidas.'
				: 'Cargá al menos una caravana, o usá "Recibir" para confirmar sólo las cabezas.'
		);

	if (identifying)
		return caravans <= expected
			? null
			: inHeader(`Hay ${expected} cabezas sin caravana: cargaste ${caravans} caravanas.`);

	if (missing === 0) return null;

	const one = missing === 1;

	// A registration leaves nothing in transit: the head missing get their caravan, or did not come off.
	if (allTagged && missingFate === 'TRANSIT')
		return inHeader(
			`${one ? 'Falta 1 caravana' : `Faltan ${missing} caravanas`}: cargalas, o marcá que no ${one ? 'bajó' : 'bajaron'} y por qué.`
		);

	// What is missing stays in transit, unless declared as not arriving — with why.
	if (missingFate === 'NOT_ARRIVING' && missingReason.trim() === '')
		return inHeader(
			`Indicá por qué ${one ? 'la cabeza que falta no va' : `las ${missing} cabezas que faltan no van`} a llegar.`
		);

	return null;
};

/** The first thing that keeps a reception from being sent, or null when it can go. */
export const receptionProblemOf = (reception: WrittenReception): ReceptionProblem | null => {
	const { heads, untagged, batches, headsByBatch } = reception;

	if (untagged > 0)
		return inHeader(
			`Hay ${untagged === 1 ? '1 renglón' : `${untagged} renglones`} con datos y sin caravana: escribí la caravana o borrá lo cargado.`
		);

	if (heads.identifying || heads.byCaravans) return caravanProblemOf(reception);

	if (heads.received == null) return { at: 'heads', message: 'Indicá cuántas cabezas llegaron.' };

	const toSplit = splitBatchesOf(heads, batches);
	const split = toSplit.length > 0 ? splitHeads(toSplit, headsByBatch, heads.received) : [];

	return typeof split === 'string' ? { at: 'split', message: split } : null;
};

/** The head counted that went to each batch: those split, or all to the one chosen for this reception only. */
const headsByBatchOf = ({ heads, batches, headsByBatch }: WrittenReception, oneOff: boolean): HeadsByBatch => {
	const { received } = heads;

	if (heads.identifying || heads.byCaravans || !received) return [];

	if (batches.length > 1) {
		const split = splitHeads(batches, headsByBatch, received);

		return typeof split === 'string' ? [] : split;
	}

	return oneOff && batches.length === 1 ? [{ batch_id: batchIdOfKey(batches[0].key), head_count: received }] : [];
};

/** A reception already checked, as the server takes it. `animals` say their own batch when it was chosen. */
export const receivePayloadOf = (
	reception: WrittenReception,
	animals: ReceivedAnimalPayload[],
	plan: ReceptionPlan
): ReceivePayload => {
	const { heads, missingFate, missingReason, note } = reception;
	const { identifying, byCaravans, caravans, missing } = heads;
	const notArriving = missingFate === 'NOT_ARRIVING' ? missing : 0;
	const written = identifying ? null : note.trim() || null;

	return {
		method: 'MANUAL',
		received_at: reception.receivedAt,
		dte_id: reception.dteId,
		animals,
		// By caravan the DTE is not closed by a count: what did not come stays in transit.
		received_head_count: identifying || byCaravans ? null : heads.received,
		missing_head_count: notArriving,
		reason: byCaravans ? (notArriving > 0 ? missingReason.trim() : null) : written,
		tri_number: caravans > 0 ? reception.triNumber : null,
		heads_by_batch: headsByBatchOf(reception, plan.oneOff),
		// Decided at this reception "from now on": the order's distribution. Only this reception: each
		// caravan (or the count) carries its batch and the plan stays.
		...(plan.sendsPlan ? { destinations: plan.rules } : {}),
		destination_reason: plan.reason.trim() || null,
		completed_by_employee_id: reception.completedByEmployeeId
	};
};

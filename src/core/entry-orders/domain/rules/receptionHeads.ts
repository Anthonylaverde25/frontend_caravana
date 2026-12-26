import type { EntryOrderDte } from '../entities/EntryOrder';
import { type BatchKey, type ReceptionBatch, batchIdOfKey } from './receptionDestinations';

/** How a DTE is being received. */
export interface ReceptionMode {
	/** "Recibir y registrar caravanas": the caravans are the point, so they are always loaded. */
	withCaravansAlways: boolean;
	/**
	 * A registration ("Registrar viaje"): what already happened at the chute. Every animal that came
	 * off has its caravan, and the head of the DTE without one are declared as not coming off, with
	 * why: nothing stays in transit.
	 */
	allTagged: boolean;
}

/** The head of the DTE without a caravan loaded: still on their way, or lost. */
export type MissingFate = 'TRANSIT' | 'NOT_ARRIVING';

/** A DTE with head in transit is received by count; one already received, only gets its caravans. */
export const isIdentifying = (dte: EntryOrderDte | null): boolean =>
	dte != null && dte.pending_count === 0 && dte.uncaravaned_count > 0;

/** The day the head of a DTE already received arrived: their caravans enter with it. */
export const arrivalDateOf = (dte: EntryOrderDte | null): string | null =>
	isIdentifying(dte) ? (dte?.heads_received_at ?? null) : null;

/** The head written, or null while it is not a whole number. */
export const receivedHeadsOf = (value: string): number | null => {
	const count = Number(value);

	return value.trim() !== '' && Number.isInteger(count) && count >= 0 ? count : null;
};

/** The head of a reception against its DTE. */
export interface ReceptionHeads {
	identifying: boolean;
	/** Received by caravan: the head that arrived are the caravans loaded, never typed again. */
	byCaravans: boolean;
	/** Head the DTE still waits for: in transit, or without caravan. */
	expected: number;
	caravans: number;
	/** Null while the count is not a whole number. */
	received: number | null;
	/** Head of the DTE with no caravan loaded, and caravans over what the DTE declares. */
	missing: number;
	excess: number;
	/** Head the caravans are counted against, and what they are. */
	caravansExpected: number;
	caravansExpectedLabel: string;
}

export const receptionHeadsOf = (
	dte: EntryOrderDte | null,
	{ withCaravansAlways, allTagged }: ReceptionMode,
	tagged: number,
	headsWritten: string
): ReceptionHeads => {
	const identifying = isIdentifying(dte);
	const byCaravans = withCaravansAlways && !identifying;
	const uncaravaned = dte?.uncaravaned_count ?? 0;
	const expected = identifying ? uncaravaned : (dte?.pending_count ?? 0);
	const caravans = identifying || withCaravansAlways ? tagged : 0;
	// Caravans first identify head of the DTE already received without one; the rest are new head.
	const newHeads = Math.max(0, caravans - uncaravaned);
	const received = byCaravans ? newHeads : receivedHeadsOf(headsWritten);
	const counted = {
		expected: (received ?? expected) + uncaravaned,
		label: received == null ? 'en tránsito' : 'recibidas'
	};

	return {
		identifying,
		byCaravans,
		expected,
		caravans,
		received,
		missing: byCaravans ? Math.max(0, expected - newHeads) : 0,
		excess: byCaravans ? Math.max(0, newHeads - expected) : 0,
		caravansExpected: identifying ? expected : byCaravans ? expected + uncaravaned : counted.expected,
		caravansExpectedLabel: identifying
			? 'sin caravana'
			: allTagged
				? 'del DTE'
				: byCaravans
					? 'en tránsito'
					: counted.label
	};
};

/** Head sent to each batch. The transit batch goes without id. */
export type HeadsByBatch = { batch_id: number | null; head_count: number }[];

/**
 * The batches the person who received the head splits them among. Received by caravan each one
 * already says its batch, so there is nothing to split.
 */
export const splitBatchesOf = (heads: ReceptionHeads, batches: ReceptionBatch[]): ReceptionBatch[] =>
	!heads.identifying && !heads.byCaravans && batches.length > 1 && heads.received !== 0 ? batches : [];

/** The split as sent, or why it does not add up. */
export const splitHeads = (
	batches: ReceptionBatch[],
	written: Record<string, string>,
	received: number
): HeadsByBatch | string => {
	const declared = batches.map(({ key }) => ({ key, head_count: Number(written[String(key)] || 0) }));

	if (declared.some((p) => !Number.isInteger(p.head_count) || p.head_count < 0))
		return 'Las cabezas por lote son números enteros.';

	const sum = declared.reduce((total, p) => total + p.head_count, 0);

	if (sum !== received) return `Las cabezas por lote suman ${sum}, pero llegaron ${received}.`;

	return declared
		.filter((p) => p.head_count > 0)
		.map((p) => ({ batch_id: batchIdOfKey(p.key as BatchKey), head_count: p.head_count }));
};

/**
 * How many caravans loaded go to each batch. Only on a first reception by caravan: with head of the
 * DTE already received without one, it cannot be told which are new.
 */
export const caravansByBatchOf = (
	dte: EntryOrderDte | null,
	heads: ReceptionHeads,
	keys: (BatchKey | null)[]
): Map<BatchKey, number> => {
	const byBatch = new Map<BatchKey, number>();

	if (!heads.byCaravans || (dte?.uncaravaned_count ?? 0) > 0) return byBatch;

	keys.forEach((key) => {
		if (key != null) byBatch.set(key, (byBatch.get(key) ?? 0) + 1);
	});

	return byBatch;
};

/**
 * Batch names come off paper, so the comparison has to survive the ways a scan mangles
 * them: casing, stray spaces and — the one that actually bites — accents. A sheet read
 * as "RECRIA NORTE" has to meet a batch stored as "Recría Norte", or every destination
 * comes back as "create a new batch" and the source is never found at all.
 *
 * Used both as the key that joins rows to destinations and as the yardstick for matching
 * a name against the batches of the company, so the two can never drift apart.
 */
export const normalizeDestinationKey = (raw: unknown): string =>
	String(raw ?? '')
		.normalize('NFD')
		// Strip combining marks: á → a, ñ → n.
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/\s+/g, ' ')
		.trim()
		.toUpperCase();

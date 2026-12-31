import type { DiagnosisFemale, OrderBull, SireStay } from '../entities/Diagnosis';

/** What the «Toro» cell of a pregnant female says, and whether it opens the list of possible sires. */
export interface SireCell {
	text: string;
	/** Known for certain: confirmed, or the one a tacto confirms by itself. */
	isSire: boolean;
	opens: boolean;
}

/** A bull (or semen) of the list: marked when he was with her, with the days they were together. */
export interface PossibleSire {
	key: string;
	name: string;
	lines: { text: string; orderCode: string | null; loose?: boolean }[];
}

const day = (iso: string): string => iso.slice(0, 10).split('-').reverse().join('/');

/** «01/09/2026 al 30/09/2026», «desde el 26/12/2026» or a single day. */
export function stayText(from: string | null, until: string | null): string {
	if (!from && !until) return 'sin fechas registradas';

	if (!from) return `hasta el ${day(until as string)}`;

	if (!until) return `desde el ${day(from)}`;

	return from === until ? `el ${day(from)}` : `${day(from)} al ${day(until)}`;
}

/**
 * The sire is told as such only when it is confirmed, or when the tacto is going to confirm it (the
 * only bull of the order, and she was with nobody else). A pregnancy already loaded without a
 * confirmed sire stays with its candidates: her months did not fit the service.
 */
export function sireCell(female: DiagnosisFemale): SireCell {
	const candidates = female.sire_candidates ?? [];
	const confirmed =
		female.confirmed_sire_label ?? candidates.find((c) => c.id !== null && c.id === female.confirmed_sire_id)?.identification;

	if (confirmed) return { text: confirmed, isSire: true, opens: false };

	if (female.sole_sire && female.reproductive_status !== 'PREGNANT') {
		return { text: female.sole_sire.identification, isSire: true, opens: false };
	}

	if (candidates.length === 0) return { text: 'Sin toros registrados', isSire: false, opens: false };

	if (female.suggested_sire) return { text: `Sugerido: ${female.suggested_sire.label}`, isSire: false, opens: true };

	return {
		text: `${candidates.length} ${candidates.length === 1 ? 'candidato' : 'candidatos'} · se confirma al nacer`,
		isSire: false,
		opens: true
	};
}

const stayLine = (stay: SireStay) => ({ text: stayText(stay.from, stay.until), orderCode: stay.order_code, loose: stay.loose });

/**
 * Every bull of the order, the ones that were with her apart from the ones that were not; of other
 * orders or of none, only the ones she was with, after this order's.
 */
export function possibleSires(female: DiagnosisFemale, orderBulls: OrderBull[]): { withHer: PossibleSire[]; others: PossibleSire[] } {
	const candidates = female.sire_candidates ?? [];
	const ofThisOrder = (c: (typeof candidates)[number]) => c.inseminated_on.length > 0 || c.stays.some((s) => s.order_code === null && !s.loose);
	const withHer = [...candidates.filter(ofThisOrder), ...candidates.filter((c) => !ofThisOrder(c))].map((c) => ({
		key: c.id !== null ? `caravan:${c.id}` : `sire:${c.semen_sire_id}`,
		name: c.identification,
		lines: [...c.inseminated_on.map((on) => ({ text: `inseminada el ${day(on)}`, orderCode: null })), ...c.stays.map(stayLine)]
	}));

	const others = new Map<string, PossibleSire>();
	orderBulls
		.filter((bull) => !candidates.some((c) => c.id === bull.id))
		.forEach((bull) => {
			const key = `caravan:${bull.id}`;
			const entry = others.get(key) ?? { key, name: bull.identification, lines: [] };
			entry.lines.push({ text: `en la orden ${bull.joined_at && bull.retired_at ? 'del ' : ''}${stayText(bull.joined_at, bull.retired_at)}`, orderCode: null });
			others.set(key, entry);
		});

	return { withHer, others: [...others.values()] };
}

import type { PaddockOccupancy, PaddockServingBull } from '@/core/paddocks/domain/entities/PaddockOccupancy';

const byOrder = (bulls: PaddockServingBull[]) => {
	const groups = new Map<string, PaddockServingBull[]>();
	bulls.forEach((b) => groups.set(b.code, [...(groups.get(b.code) ?? []), b]));
	return [...groups.entries()];
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The heads hint: the batches, plus the bulls serving here and minus those serving away. */
export function headsHint(paddock: PaddockOccupancy): string {
	const parts = [plural(paddock.batches.length, 'lote', 'lotes')];
	byOrder(paddock.bullsServingHere).forEach(([code, bulls]) => parts.push(`+ ${plural(bulls.length, 'toro', 'toros')} de ${code}`));
	if (paddock.bullsServingAway.length > 0) {
		parts.push(`${plural(paddock.bullsServingAway.length, 'toro sirviendo', 'toros sirviendo')} afuera`);
	}
	return parts.join(' · ');
}

const dmy = (iso: string) => iso.split('-').reverse().join('/');

/** The day each order here ended its service, when it did (its bulls were left alone). */
function endedOnByCode(service: PaddockOccupancy['service']): Map<string, string> {
	const ended = new Map<string, string>();
	if (!service) return ended;
	[service, ...service.together].forEach((s) => {
		if (s.endedOn !== null) ended.set(s.code, s.endedOn);
	});
	return ended;
}

/** Every order in the paddock ended its service: only its bulls are left, it is not «en servicio». */
export function serviceEnded(service: PaddockOccupancy['service']): boolean {
	return service !== null && service.endedOn !== null && service.together.every((t) => t.endedOn !== null);
}

/**
 * Bulls serving here, per order: «RH-T-01 y RH-T-02 de SO-2026-005 (Torada (TEST))». Those of an order
 * whose service ended say so: they are alone, not serving.
 */
export function servingHereLines(bulls: PaddockServingBull[], service: PaddockOccupancy['service'] = null): string[] {
	const ended = endedOnByCode(service);
	return byOrder(bulls).map(([code, group]) => {
		const tags = group.map((b) => b.tag).join(', ');
		const batches = [...new Set(group.map((b) => b.batchName).filter(Boolean))].join(', ');
		const endedOn = ended.get(code);
		return `${tags} de ${code}${batches ? ` (siguen en ${batches})` : ''}${endedOn ? ` · servicio terminado el ${dmy(endedOn)}` : ''}`;
	});
}

/** Bulls of the batches here serving elsewhere, per paddock. */
export function servingAwayLines(bulls: PaddockServingBull[]): string[] {
	const groups = new Map<string, PaddockServingBull[]>();
	bulls.forEach((b) => {
		const key = `${b.paddockName ?? 'otro potrero'} · ${b.code}`;
		groups.set(key, [...(groups.get(key) ?? []), b]);
	});
	return [...groups.entries()].map(([key, group]) => `${group.map((b) => b.tag).join(', ')} en ${key}`);
}

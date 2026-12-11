import type { PlaceGroup, ServicePlace } from '@/features/gestation/hooks/useServiceStartReview';
import type { PlaceDecisionDraft } from './usePlaceDecisions';

interface PlaceSummaryInput {
	place: ServicePlace;
	/** The paddock the review read: where the batch is, or the one chosen. */
	paddockName: string | null;
	groups: PlaceGroup[];
	drafts: Record<string, PlaceDecisionDraft>;
	paddockNameOf: (id: number) => string | null;
}

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** One answered group of the review, said as what will happen; null when there is nothing to say. */
function groupLine(group: PlaceGroup, draft: PlaceDecisionDraft, paddockNameOf: (id: number) => string | null): string | null {
	const name = group.batch?.name ?? 'El lote';
	const heads = group.caravans.length;

	switch (draft.action) {
		case 'INCLUDE':
			return `Se suma ${name} a la orden: ${count(group.counts?.apt ?? heads, 'vientre', 'vientres')} con los toros.`;
		case 'MOVE': {
			const to = draft.destinationPaddockId ? paddockNameOf(draft.destinationPaddockId) : null;
			return `${name} se mueve a ${to ?? 'otro potrero'}.`;
		}
		case 'SET_ASIDE':
			return `${count(heads, 'no apta', 'no aptas')} de ${name} ${heads === 1 ? 'se aparta' : 'se apartan'} a ${
				draft.destinationBatchName ?? 'otro lote'
			}.`;
		case 'ACCEPT':
			return group.kind === 'UNFIT_IN_SERVED'
				? `${count(heads, 'no apta', 'no aptas')} de ${name} ${heads === 1 ? 'queda' : 'quedan'} con los toros.`
				: `${name} se queda con los toros: ${count(heads, 'hembra no apta queda expuesta', 'hembras no aptas quedan expuestas')}.`;
		default:
			// CHANGE_PLACE is answered above, in «¿Dónde se hace el servicio?»: the start stops until then.
			return null;
	}
}

/**
 * «Qué va a pasar» in the place (Potreros M5): where the bulls go out and what each answer of the
 * review does, worded the same in every screen that starts a natural service.
 */
export function placeSummaryLines({ place, paddockName, groups, drafts, paddockNameOf }: PlaceSummaryInput): string[] {
	const where =
		place.mode === 'UNREGISTERED'
			? 'El servicio se hace en un lugar sin registrar: no se revisa quién más está ahí.'
			: paddockName
				? `El servicio se hace en ${paddockName}.`
				: 'El servicio se hace donde está el lote, que no está en ningún potrero.';

	const decided = groups
		.filter((g) => g.severity === 'DECIDE' && drafts[g.key])
		.map((g) => groupLine(g, drafts[g.key], paddockNameOf))
		.filter((line): line is string => line !== null);

	return [where, ...decided];
}

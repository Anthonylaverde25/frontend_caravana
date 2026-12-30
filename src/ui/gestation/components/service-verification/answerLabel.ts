import type { PlaceAction, PlaceGroup } from '@/core/service-orders/domain/entities/ServicePlace';

/** Replacement heifers have their destination: they are only asked whether the batch is Cría now. */
export const asksOnlyBreeding = (group: PlaceGroup): boolean =>
	group.kind === 'HEIFERS' && !group.options.includes('TO_REPLACEMENT');

/** How each answer reads: about a whole batch, or about who does not go to the service in one that does. */
export function answerLabel(
	action: PlaceAction,
	kind: PlaceGroup['kind'],
	planning = false,
	onlyBreeding = false,
	/** The question is about a single animal. */
	single = false
): string {
	if (kind === 'FATTENING') {
		if (action === 'TO_REPLACEMENT')
			return 'Reposición: todo el lote pasa a Recría, con las vaquillonas como futuras madres';

		if (action === 'TO_BREEDING') return 'Cría: todo el lote pasa a Cría';

		return 'Lo decido después del tacto: todo el lote pasa a Recría y nadie cambia de categoría';
	}

	if (kind === 'MALES_IN_SERVED') {
		if (action === 'SET_ASIDE') return single ? 'Lo aparto a otro lote' : 'Los aparto a otro lote';

		return single ? 'Sigue en el lote' : 'Siguen en el lote';
	}

	switch (action) {
		case 'INCLUDE':
			return planning ? 'Sí: entran al servicio y cuentan en su preñez' : 'Entran al servicio';
		case 'MOVE':
			return 'Los muevo a otro potrero';
		case 'SET_ASIDE':
			return single ? 'La aparto a otro lote' : 'Las aparto a otro lote';
		case 'BULL_GOES':
			return 'Entra al servicio con ellas';
		case 'TO_REPLACEMENT':
			return 'Reposición: quedan como futuras madres';
		case 'TO_BREEDING':
			return onlyBreeding ? 'Sí: todo el lote pasa a Cría' : 'Cría: todo el lote pasa a Cría';
		case 'DECIDE_LATER':
			if (onlyBreeding) return 'Todavía no: lo decido al cerrar el tacto';

			return 'Por ahora siguen igual: lo decido después del tacto';
		case 'BULL_STAYS':
			return 'No entra: queda libre';
		case 'KEEP_PLAN':
			return 'Mantenerlo: el plan no cambia';
		case 'RESCHEDULE_PLAN':
			return 'Cambiar la fecha';
		case 'CANCEL_PLAN':
			return 'Anularlo: el lote queda sin plan';
		default:
			if (kind === 'UNFIT_IN_SERVED') return single ? 'Queda con los toros igual' : 'Quedan con los toros igual';

			return planning
				? 'No: quedan en la orden igual y se les hace tacto, pero su preñez se cuenta aparte (exposición no planificada)'
				: 'Quedan con los toros, pero no lo planifiqué';
	}
}

/** A whole batch that meets the bulls: either it was planned for the service, or it happened. */
const PLANNING_KINDS: PlaceGroup['kind'][] = ['OTHER_BATCH', 'ENTRY_ELSEWHERE'];

/** A batch that could enter the service: whether it was planned is what only the user knows. */
export function asksPlanning(group: PlaceGroup): boolean {
	return PLANNING_KINDS.includes(group.kind) && group.options.includes('INCLUDE') && group.options.includes('ACCEPT');
}

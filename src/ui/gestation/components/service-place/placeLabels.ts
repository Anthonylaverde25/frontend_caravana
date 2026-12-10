import type { PlaceAction } from '@/features/gestation/hooks/useServiceStartReview';

/** How each answer of the place review reads to the user (Potreros P12). */
export const PLACE_ACTION_LABEL: Record<PlaceAction, string> = {
	SET_ASIDE: 'Apartarlas a otro lote',
	ACCEPT: 'Dejarlas con los toros',
	MOVE: 'Mover el lote a otro potrero',
	INCLUDE: 'Sumarlo al servicio',
	CHANGE_PLACE: 'Hacer el servicio en otro lugar'
};

/** The prefix the API keys each group's error with: place_decisions.{group}. */
export const PLACE_ERROR_PREFIX = 'place_decisions.';

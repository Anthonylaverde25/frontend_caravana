import { goingBullIds, type BullsOnMove } from '@/core/paddocks/domain/entities/BullsOnMove';
import type { ArrivingBulls } from '@/core/paddocks/domain/entities/ArrivingBulls';
import type { PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';
import { sameDaySplitAsked } from '../SameDaySplitQuestion';
import type { MoveAnswersState } from './useMoveAnswers';

/** The first question about bulls and services still open, checked on the confirm click; null when none is. */
export function missingBullAnswer(
	moves: PaddockMove[],
	{ bulls, arriving }: { bulls: BullsOnMove | null; arriving: ArrivingBulls | null },
	state: MoveAnswersState
): string | null {
	if (moves.some((m) => m.joinChoice) && state.answers.joinOrderId === null) {
		return moves.length === 1 ? 'Elegí qué servicio lo lleva al tacto.' : 'Elegí qué servicio los lleva al tacto.';
	}

	const anyGoes = bulls !== null && goingBullIds(bulls, state.answers).length > 0;

	if (sameDaySplitAsked(moves, anyGoes) && state.answers.sameDayTogether === null) {
		return 'Contá si llegaron a estar juntos los dos servicios.';
	}

	return state.validate(bulls, arriving);
}

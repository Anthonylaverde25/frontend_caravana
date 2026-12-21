import { useState } from 'react';
import type { PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';
import StartBatchServiceDialog from '@/ui/batches/components/dialogs/StartBatchServiceDialog';
import { loneBullsMove } from './LoneBullsProposalField';

/**
 * The answer to «¿arrancás una orden nueva con esos toros?» and what follows a «Sí»: once the move is
 * done, «Iniciar servicio» opens for that batch with those bulls and the move date. The move window
 * stays mounted (hidden) until it closes.
 */
export function useLoneBullsFollowUp() {
	const [answer, setAnswer] = useState<boolean | null>(null);
	const [following, setFollowing] = useState<{ move: PaddockMove; done: () => void } | null>(null);

	/** Checked on the confirm click: the message when the question is still open. */
	const missing = (moves: PaddockMove[] | null) =>
		moves && loneBullsMove(moves) && answer === null ? 'Contá si arrancás una orden nueva con esos toros.' : null;

	/** After a successful move: opens the service form on a «Sí», or just finishes. */
	const afterMove = (moves: PaddockMove[], done: () => void) => {
		const move = loneBullsMove(moves);
		if (answer && move) setFollowing({ move, done });
		else done();
	};

	const dialog = following?.move.loneBulls ? (
		<StartBatchServiceDialog
			open
			batch={{ id: following.move.batch.id, name: following.move.batch.name }}
			preset={{ maleIds: following.move.loneBulls.bulls.map((b) => b.id), startDate: following.move.date }}
			onClose={() => {
				const { done } = following;
				setFollowing(null);
				done();
			}}
		/>
	) : null;

	return { answer, setAnswer, reset: () => setAnswer(null), missing, afterMove, following: following !== null, dialog };
}

import type { BullsOnMove } from '@/core/paddocks/domain/entities/BullsOnMove';
import type { MoveAnswersState } from './useMoveAnswers';
import MoveQuestionBox from './MoveQuestionBox';
import YesNoAnswer from './YesNoAnswer';

interface MoreBullsQuestionProps {
	order: BullsOnMove['moreBulls'][number];
	state: MoveAnswersState;
}

/** The paddock is left without bulls: its service waits for others or ends that day. */
export default function MoreBullsQuestion({ order, state }: MoreBullsQuestionProps) {
	return (
		<MoveQuestionBox
			title={order.message}
			error={state.errors[`more_bulls.${order.orderId}`]}
		>
			<YesNoAnswer
				value={state.answers.moreBulls[order.orderId] ?? null}
				onChange={(coming) => state.setMoreBulls(order.orderId, coming)}
				yes={`Sí: ${order.code} sigue abierta y espera el reemplazo`}
				no={`No: ${order.code} termina ese día y pasa al tacto`}
			/>
		</MoveQuestionBox>
	);
}

import { Alert, Stack } from '@mui/material';
import { goingBullIds, type BullsOnMove } from '@/core/paddocks/domain/entities/BullsOnMove';
import type { PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';
import SameDaySplitQuestion, { sameDaySplitAsked } from '../SameDaySplitQuestion';
import type { MoveAnswersState } from './useMoveAnswers';
import BullsGoingField from './BullsGoingField';
import MoreBullsQuestion from './MoreBullsQuestion';
import ServiceStartQuestion from './ServiceStartQuestion';

interface BullsOnMoveSectionProps {
	moves: PaddockMove[];
	bulls: BullsOnMove | null;
	state: MoveAnswersState;
}

/** Everything a move asks about bulls: which go and, only when an answer opens it, what follows. */
export default function BullsOnMoveSection({ moves, bulls, state }: BullsOnMoveSectionProps) {
	if (!bulls) return null;

	const anyGoes = goingBullIds(bulls, state.answers).length > 0;
	const services = [...new Map(moves.flatMap((m) => (m.service ? [[m.service.orderId, m.service] as const] : []))).values()];
	const sameDay = services.flatMap((s) => s.separation.filter((side) => side.sameDay));
	const joinings = anyGoes ? services.flatMap((s) => s.joinings) : [];
	const warnings = [...new Set(joinings.flatMap((j) => [j.message, ...j.heiferWarnings]))];

	return (
		<Stack spacing={1.5}>
			<BullsGoingField
				bulls={bulls}
				state={state}
				batchNames={moves.map((m) => m.batch.name)}
			/>
			{sameDaySplitAsked(moves, anyGoes) && (
				<SameDaySplitQuestion
					codes={[services[0].code, ...sameDay.map((s) => s.code)]}
					date={moves[0]?.date ?? ''}
					value={state.answers.sameDayTogether}
					onChange={state.setSameDayTogether}
				/>
			)}
			{bulls.starts.map((start) => (
				<ServiceStartQuestion
					key={start.batchId}
					start={start}
					state={state}
					date={moves[0]?.date ?? ''}
				/>
			))}
			{bulls.moreBulls.map((order) => (
				<MoreBullsQuestion
					key={order.orderId}
					order={order}
					state={state}
				/>
			))}
			{warnings.map((line) => (
				<Alert
					key={line}
					severity="warning"
					sx={{ fontSize: 'support', py: 0.5 }}
				>
					{line}
				</Alert>
			))}
		</Stack>
	);
}

import { Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import { goingBullIds, type BullsOnMove } from '@/core/paddocks/domain/entities/BullsOnMove';
import type { MoveAnswersState } from './useMoveAnswers';
import MoveQuestionBox from './MoveQuestionBox';

interface BullsGoingFieldProps {
	bulls: BullsOnMove;
	state: MoveAnswersState;
	batchNames: string[];
}

/** Which bulls go with the batches, one by one: only the ones that are in the paddock that day. */
export default function BullsGoingField({ bulls, state, batchNames }: BullsGoingFieldProps) {
	if (bulls.groups.length === 0) return null;

	const going = goingBullIds(bulls, state.answers);
	const toggle = (id: number, checked: boolean) =>
		state.setBullIdsGoing(checked ? [...going, id] : going.filter((g) => g !== id));

	return (
		<MoveQuestionBox
			title={`¿Qué toros van con ${batchNames.length === 1 ? batchNames[0] : 'los lotes'}?`}
			error={state.errors.bull_ids_going}
		>
			<Stack
				spacing={1}
				sx={{ mt: 1 }}
			>
				{bulls.groups.map((group) => (
					<Stack key={group.title}>
						<Typography sx={{ fontSize: 'support', fontWeight: 600, color: 'text.secondary' }}>
							{group.title}
						</Typography>
						{group.bulls.map((bull) => (
							<FormControlLabel
								key={bull.id}
								control={
									<Checkbox
										size="small"
										checked={going.includes(bull.id)}
										onChange={(e) => toggle(bull.id, e.target.checked)}
										sx={{ py: 0.5 }}
									/>
								}
								label={
									<Typography sx={{ fontSize: 'data', fontVariantNumeric: 'tabular-nums' }}>
										{bull.tag}
									</Typography>
								}
							/>
						))}
					</Stack>
				))}
			</Stack>
			<Typography sx={{ fontSize: 'support', color: 'text.secondary', mt: 0.5 }}>
				{`Los que no marques se quedan en ${bulls.place ?? 'donde están'}.`}
			</Typography>
		</MoveQuestionBox>
	);
}

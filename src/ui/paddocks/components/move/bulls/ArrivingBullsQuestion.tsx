import { Checkbox, FormControlLabel, Radio, RadioGroup, Stack, Typography } from '@mui/material';
import {
	joiningBullIds,
	type ArrivingBullsDecision,
	type ArrivingBullsQuestion as Question
} from '@/core/paddocks/domain/entities/ArrivingBulls';
import type { MoveAnswersState } from './useMoveAnswers';
import MoveQuestionBox from './MoveQuestionBox';

interface ArrivingBullsQuestionProps {
	question: Question;
	state: MoveAnswersState;
}

const helperSx = { fontSize: 'support', color: 'text.secondary' } as const;

const OPTIONS: { decision: ArrivingBullsDecision; label: string }[] = [
	{ decision: 'JOIN', label: 'A servir: se suman al servicio' },
	{ decision: 'EXPOSED', label: 'No son del servicio, pero quedan con las vacas' },
	{ decision: 'SEPARATE', label: 'No tienen que quedar juntos: los voy a separar' }
];

/** Entire males of no order that end up with a service: what they do there. Nothing comes marked. */
export default function ArrivingBullsQuestion({ question, state }: ArrivingBullsQuestionProps) {
	const answer = state.answers.arrivingBulls[question.batchId];
	const set = (patch: Partial<NonNullable<typeof answer>>) => state.setArrivingBulls(question.batchId, patch);
	const marked = joiningBullIds(question, answer);
	const toggle = (id: number, checked: boolean) =>
		set({ bullIds: checked ? [...marked, id] : marked.filter((m) => m !== id) });
	const error = state.errors[`arriving_bulls.${question.batchId}`];

	return (
		<MoveQuestionBox
			title={question.message}
			error={error === question.message ? 'Elegí una respuesta.' : error}
		>
			<Typography sx={{ ...helperSx, mt: 0.5 }}>{question.detail}</Typography>
			<RadioGroup
				value={answer?.decision ?? ''}
				onChange={(e) => set({ decision: e.target.value as ArrivingBullsDecision })}
				sx={{ mt: 0.5 }}
			>
				{OPTIONS.map(({ decision, label }) => (
					<FormControlLabel
						key={decision}
						value={decision}
						disabled={decision === 'JOIN' && !question.canJoin}
						control={
							<Radio
								size="small"
								sx={{ py: 0.5 }}
							/>
						}
						label={<Typography sx={{ fontSize: 'data' }}>{label}</Typography>}
					/>
				))}
			</RadioGroup>
			{!question.canJoin && (
				<Typography sx={{ ...helperSx, mt: 0.5 }}>
					{`No se pueden sumar: ${[...question.services, ...question.bulls].find((o) => o.reason)?.reason ?? ''}`}
				</Typography>
			)}

			{answer?.decision === 'JOIN' && (
				<Stack
					spacing={1}
					sx={{ mt: 1, ml: 3.5 }}
				>
					{question.services.length > 1 && (
						<RadioGroup
							value={answer.orderId ?? ''}
							onChange={(e) => set({ orderId: Number(e.target.value) })}
						>
							<Typography sx={{ ...helperSx, fontWeight: 600 }}>¿A qué servicio?</Typography>
							{question.services.map((service) => (
								<FormControlLabel
									key={service.orderId}
									value={service.orderId}
									disabled={service.reason !== null}
									control={
										<Radio
											size="small"
											sx={{ py: 0.5 }}
										/>
									}
									label={
										<Typography sx={{ fontSize: 'data', fontVariantNumeric: 'tabular-nums' }}>
											{`${service.label} · ${service.reason ?? `${service.females} ${service.females === 1 ? 'vientre' : 'vientres'}`}`}
										</Typography>
									}
								/>
							))}
						</RadioGroup>
					)}
					<Stack>
						<Typography sx={{ ...helperSx, fontWeight: 600 }}>¿Cuáles se suman?</Typography>
						{question.bulls.map((bull) => (
							<FormControlLabel
								key={bull.id}
								disabled={bull.reason !== null}
								control={
									<Checkbox
										size="small"
										checked={marked.includes(bull.id)}
										onChange={(e) => toggle(bull.id, e.target.checked)}
										sx={{ py: 0.5 }}
									/>
								}
								label={
									<Typography sx={{ fontSize: 'data', fontVariantNumeric: 'tabular-nums' }}>
										{bull.reason ? `${bull.tag} · ${bull.reason}` : bull.tag}
									</Typography>
								}
							/>
						))}
						<Typography sx={helperSx}>
							Los que no se sumen quedan con las vacas y también son posibles padres.
						</Typography>
					</Stack>
				</Stack>
			)}
		</MoveQuestionBox>
	);
}

import { Checkbox, FormControlLabel, Stack, TextField, Typography } from '@mui/material';
import type { ServiceStartOnMove } from '@/core/paddocks/domain/entities/BullsOnMove';
import { formatDate } from '@/core/paddocks/domain/rules/paddockRules';
import type { MoveAnswersState } from './useMoveAnswers';
import MoveQuestionBox from './MoveQuestionBox';
import YesNoAnswer from './YesNoAnswer';

interface ServiceStartQuestionProps {
	start: ServiceStartOnMove;
	state: MoveAnswersState;
	/** The day of the move: the service cannot end before it. */
	date: string;
}

/** A batch leaves with bulls and had no service of its own: whether it starts, planned or not. */
export default function ServiceStartQuestion({ start, state, date }: ServiceStartQuestionProps) {
	const answer = state.answers.serviceStarts[start.batchId];

	if (!start.canStart) {
		return (
			<MoveQuestionBox title={`${start.batchName} sigue con esos toros, sin planificar`}>
				<Typography sx={{ fontSize: 'support', color: 'text.secondary', mt: 0.5 }}>
					{`Su servicio no puede empezar ahora: ${start.reason}`}
				</Typography>
			</MoveQuestionBox>
		);
	}

	const { plan } = start;

	return (
		<MoveQuestionBox
			title={start.message}
			error={state.errors[`service_starts.${start.batchId}`]}
		>
			{plan && (
				<Typography sx={{ fontSize: 'support', color: 'text.secondary', mt: 0.5 }}>
					{`Tiene planificado ${plan.code} para el ${formatDate(plan.startDate)}.`}
				</Typography>
			)}
			<YesNoAnswer
				value={answer?.starts ?? null}
				onChange={(starts) => state.setServiceStart(start.batchId, { starts })}
				yes={plan ? `Sí: empieza ${plan.code}` : 'Sí: empieza un servicio nuevo'}
				no={
					plan
						? `No: sigue con esos toros sin planificar y ${plan.code} sigue en pie`
						: 'No: sigue con esos toros, sin planificar'
				}
			/>
			{answer?.starts && !plan && (
				<TextField
					type="date"
					label="Retiro previsto de los toros"
					variant="filled"
					size="small"
					value={answer.endDate ?? start.endDate ?? ''}
					onChange={(e) => state.setServiceStart(start.batchId, { endDate: e.target.value })}
					InputProps={{ sx: { bgcolor: 'action.hover' } }}
					inputProps={{ min: date }}
					InputLabelProps={{ shrink: true }}
					sx={{ mt: 1, ml: 3.5, minWidth: 220 }}
				/>
			)}
			{answer?.starts && start.rest && (
				<Stack sx={{ mt: 1, ml: 3.5 }}>
					<Typography sx={{ fontSize: 'support' }}>{start.rest}</Typography>
					<FormControlLabel
						control={
							<Checkbox
								size="small"
								checked={answer.acceptNotRested ?? false}
								onChange={(e) =>
									state.setServiceStart(start.batchId, { acceptNotRested: e.target.checked })
								}
							/>
						}
						label={<Typography sx={{ fontSize: 'data' }}>Sí, entran igual</Typography>}
					/>
				</Stack>
			)}
		</MoveQuestionBox>
	);
}

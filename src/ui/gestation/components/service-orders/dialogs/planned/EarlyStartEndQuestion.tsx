import { Box, FormControlLabel, Radio, RadioGroup, Typography } from '@mui/material';
import type { EarlyStart, EndAnswer } from '@/core/service-orders/domain/rules/plannedStart';
import { formatDay } from '@/ui/gestation/utils/reproductiveVerdict';

interface EarlyStartEndQuestionProps {
	early: EarlyStart;
	answer: EndAnswer | null;
	onAnswer: (answer: EndAnswer) => void;
	error: string | null;
}

const days = (count: number) => `${count} ${count === 1 ? 'día' : 'días'}`;

/** A plan that starts before its day: whether its end stays, or moves to keep the planned length. */
export default function EarlyStartEndQuestion({ early, answer, onAnswer, error }: EarlyStartEndQuestionProps) {
	const options: { value: EndAnswer; label: string }[] = [
		{
			value: 'KEEP',
			label: `El ${formatDay(early.plannedEnd)}, como se planificó: dura ${days(early.daysToPlannedEnd)}`
		},
		{
			value: 'SHIFT',
			label: `El ${formatDay(early.shiftedEnd)}: dura los ${days(early.plannedDays)} planificados`
		}
	];

	return (
		<Box sx={{ border: 1, borderColor: error ? 'error.main' : 'divider', borderRadius: '6px', p: 2 }}>
			<Typography
				variant="body2"
				sx={{ fontWeight: 600 }}
			>
				Empieza {days(early.daysEarlier)} antes de lo planificado. ¿Cuándo termina el servicio?
			</Typography>
			<RadioGroup
				value={answer ?? ''}
				onChange={(event) => onAnswer(event.target.value as EndAnswer)}
			>
				{options.map((option) => (
					<FormControlLabel
						key={option.value}
						value={option.value}
						control={<Radio size="small" />}
						label={<Typography variant="body2">{option.label}</Typography>}
					/>
				))}
			</RadioGroup>
			{error && (
				<Typography
					variant="caption"
					sx={{ color: 'error.main' }}
				>
					{error}
				</Typography>
			)}
		</Box>
	);
}

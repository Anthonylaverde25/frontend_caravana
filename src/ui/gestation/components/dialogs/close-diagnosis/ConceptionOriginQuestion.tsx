import { useState } from 'react';
import { Box, Button, FormControlLabel, FormHelperText, Radio, RadioGroup, Stack, Typography } from '@mui/material';
import type { ConceptionOrigin, ConceptionQuestion } from '@/features/gestation/hooks/useConceptionQuestions';

interface ConceptionOriginQuestionProps {
	question: ConceptionQuestion;
	/** Female id → answer; a female not listed is still to be answered. */
	answers: Record<number, ConceptionOrigin>;
	onAnswer: (femaleIds: number[], origin: ConceptionOrigin) => void;
	error?: string;
}

/**
 * «¿Cuándo se preñaron?»: asked once for the whole group, with no answer marked, and animal by
 * animal when they were not all the same.
 */
export default function ConceptionOriginQuestion({ question, answers, onAnswer, error }: ConceptionOriginQuestionProps) {
	const [perAnimal, setPerAnimal] = useState(false);
	const ids = question.females.map((female) => female.caravan_id);
	const same = ids.every((id) => answers[id] === answers[ids[0]]) ? answers[ids[0]] : undefined;
	const one = ids.length === 1;

	return (
		<Box sx={{ border: 1, borderColor: error ? 'error.main' : 'divider', borderRadius: '6px', px: 2, py: 1.5 }}>
			<Typography sx={{ fontSize: '0.9rem', fontWeight: 700 }}>{question.title}</Typography>
			{question.context.map((line) => (
				<Typography
					key={line}
					variant="body2"
					color="text.secondary"
				>
					{line}
				</Typography>
			))}

			<Typography sx={{ fontSize: '0.875rem', fontWeight: 600, mt: 1 }}>
				{one ? '¿Cuándo se preñó?' : '¿Cuándo se preñaron?'}
			</Typography>

			{!perAnimal && (
				<RadioGroup
					value={same ?? ''}
					onChange={(e) => onAnswer(ids, e.target.value as ConceptionOrigin)}
				>
					{question.options.map((option) => (
						<FormControlLabel
							key={option.value}
							value={option.value}
							control={
								<Radio
									size="small"
									sx={{ py: 0.5 }}
								/>
							}
							label={<Typography sx={{ fontSize: '0.875rem' }}>{option.label}</Typography>}
						/>
					))}
				</RadioGroup>
			)}

			{perAnimal && (
				<Stack
					spacing={1}
					sx={{ mt: 0.5, maxHeight: 280, overflow: 'auto' }}
				>
					{question.females.map((female) => (
						<Box
							key={female.caravan_id}
							sx={{ borderTop: 1, borderColor: 'divider', pt: 1 }}
						>
							<Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.82rem' }}>
								{female.identification} · {female.months.toLocaleString('es-AR')} meses
							</Typography>
							<RadioGroup
								value={answers[female.caravan_id] ?? ''}
								onChange={(e) => onAnswer([female.caravan_id], e.target.value as ConceptionOrigin)}
							>
								{question.options.map((option) => (
									<FormControlLabel
										key={option.value}
										value={option.value}
										control={
											<Radio
												size="small"
												sx={{ py: 0.25 }}
											/>
										}
										label={<Typography sx={{ fontSize: '0.82rem' }}>{option.label}</Typography>}
									/>
								))}
							</RadioGroup>
						</Box>
					))}
				</Stack>
			)}

			{!one && (
				<Button
					size="small"
					variant="text"
					onClick={() => setPerAnimal((on) => !on)}
					sx={{ mt: 0.5, px: 0, fontWeight: 600, textTransform: 'none' }}
				>
					{perAnimal ? 'Responder por todas juntas' : 'Responder por animal'}
				</Button>
			)}
			{error && <FormHelperText error>{error}</FormHelperText>}
		</Box>
	);
}

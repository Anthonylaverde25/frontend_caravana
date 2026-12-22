import { Fragment, type ReactNode } from 'react';
import { Box, Chip, FormControlLabel, Radio, RadioGroup, Typography } from '@mui/material';
import type { BreedingAnswer, BreedingQuestion } from '@/core/batches/domain/breedingStep';

interface BreedingAnswerOptionsProps {
	question: BreedingQuestion;
	answer: BreedingAnswer | null;
	onAnswer: (answer: BreedingAnswer) => void;
	/** The batch they go to, right under the answer that asks for it. */
	target: ReactNode;
}

interface Option {
	value: BreedingAnswer;
	label: string;
	help?: string;
	disabled?: boolean;
}

function optionsOf(question: BreedingQuestion): Option[] {
	const others = question.not_pregnant;
	const alsoPass =
		others === 0
			? 'Nadie cambia de lote ni de potrero.'
			: `Nadie cambia de lote ni de potrero. ${others === 1 ? 'La que no está preñada también pasa.' : `Las ${others} que no están preñadas también pasan.`}`;
	const none = question.targets.length === 0;

	return [
		{
			value: 'EXISTING_BATCH',
			label: 'A un lote de Cría que ya existe',
			help: none ? 'No hay ninguno que las reciba.' : undefined,
			disabled: none
		},
		{
			value: 'NEW_BATCH',
			label: question.paddock_name
				? `A un lote de Cría nuevo, en ${question.paddock_name}`
				: 'A un lote de Cría nuevo'
		},
		{
			value: 'WHOLE_BATCH',
			label: 'Todo el lote pasa a Cría',
			help: question.whole_batch_problem ?? alsoPass,
			disabled: question.whole_batch_problem !== null
		},
		{ value: 'FOR_SALE', label: 'No pasan: son para venta' },
		{ value: 'LATER', label: 'Decidir después' }
	];
}

/** «¿Cómo pasan a Cría?», with nothing marked: the suggested answer is only labelled. */
export default function BreedingAnswerOptions({ question, answer, onAnswer, target }: BreedingAnswerOptionsProps) {
	return (
		<RadioGroup
			value={answer ?? ''}
			onChange={(e) => onAnswer(e.target.value as BreedingAnswer)}
		>
			{optionsOf(question).map((option) => (
				<Fragment key={option.value}>
					<FormControlLabel
						value={option.value}
						disabled={option.disabled}
						control={
							<Radio
								size="small"
								sx={{ py: 0.5 }}
							/>
						}
						label={
							<Box>
								<Typography
									component="span"
									sx={{ fontSize: '0.875rem' }}
								>
									{option.label}
								</Typography>
								{question.suggested === option.value && (
									<Chip
										label="Sugerida"
										size="small"
										variant="outlined"
										color="primary"
										sx={{ ml: 1, height: 20 }}
									/>
								)}
								{option.help && (
									<Typography
										variant="caption"
										color="text.secondary"
										sx={{ display: 'block' }}
									>
										{option.help}
									</Typography>
								)}
							</Box>
						}
					/>
					{answer === option.value &&
						(option.value === 'EXISTING_BATCH' || option.value === 'NEW_BATCH') &&
						target}
				</Fragment>
			))}
		</RadioGroup>
	);
}

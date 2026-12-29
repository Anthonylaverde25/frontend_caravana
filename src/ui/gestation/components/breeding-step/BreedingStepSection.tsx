import type { ReactNode } from 'react';
import { Box, FormHelperText, Typography } from '@mui/material';
import type { BreedingQuestion } from '@/core/batches/domain/breedingStep';
import BreedingAnswerOptions from './BreedingAnswerOptions';
import BreedingReplacementQuestion from './BreedingReplacementQuestion';
import BreedingRestFields from './BreedingRestFields';
import BreedingTargetField from './BreedingTargetField';
import { asksReplacement, cullCows, movesAnimals, passingFemales } from '@/core/batches/domain/rules/breedingAnswers';
import type { BreedingAnswersController } from './useBreedingAnswers';

interface BreedingStepSectionProps {
	question: BreedingQuestion;
	answers: BreedingAnswersController;
	/** What else is decided about this batch (its empties, at the closing). */
	children?: ReactNode;
}

/** How the pregnant females of one Recría or Invernada batch become Cría. */
export default function BreedingStepSection({ question, answers, children }: BreedingStepSectionProps) {
	const draft = answers.draftOf(question.batch_id);
	const errors = answers.errorsOf(question.batch_id);
	const change = (patch: Parameters<BreedingAnswersController['update']>[1]) =>
		answers.update(question.batch_id, patch);
	const total = question.females.length;
	const calved = question.females.filter((female) => female.calved).length;
	const toReplace = asksReplacement(question, draft);
	const who = [
		total > calved && `${total - calved} ${total - calved === 1 ? 'preñada' : 'preñadas'}`,
		calved > 0 && `${calved} ${calved === 1 ? 'parida' : 'paridas'}`
	]
		.filter(Boolean)
		.join(' y ');

	return (
		<Box
			sx={{
				border: 1,
				borderColor: Object.keys(errors).length > 0 ? 'error.main' : 'divider',
				borderRadius: '6px',
				px: 2,
				py: 1.5
			}}
		>
			<Typography sx={{ fontSize: 'data', fontWeight: 600 }}>
				{question.batch_name} · {question.activity_name ?? 'Recría'}
				{question.paddock_name ? ` · ${question.paddock_name}` : ''}
			</Typography>
			<Typography sx={{ fontSize: 'data', fontWeight: 600, mt: 1 }}>
				{who} · {total === 1 ? '¿Cómo pasa a Cría?' : '¿Cómo pasan a Cría?'}
			</Typography>

			<BreedingAnswerOptions
				question={question}
				answer={draft.answer}
				onAnswer={(answer) => change({ answer })}
				target={
					<BreedingTargetField
						question={question}
						draft={draft}
						errors={errors}
						onChange={change}
					/>
				}
			/>
			{errors.answer && <FormHelperText error>{errors.answer}</FormHelperText>}

			{movesAnimals(draft.answer) && (
				<BreedingRestFields
					question={question}
					draft={draft}
					errors={errors}
					onChange={change}
				/>
			)}

			{toReplace > 0 && (
				<BreedingReplacementQuestion
					count={toReplace}
					cows={cullCows(question, draft)}
					passing={passingFemales(question, draft).length}
					value={draft.toReplacement}
					onChange={(toReplacement) => change({ toReplacement })}
					error={errors.to_replacement}
				/>
			)}

			{children && <Box sx={{ mt: 2 }}>{children}</Box>}
		</Box>
	);
}

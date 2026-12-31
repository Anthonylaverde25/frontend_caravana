import { useState } from 'react';
import { Box, Button, FormControlLabel, FormHelperText, Radio, RadioGroup, Stack, Typography } from '@mui/material';
import type { BreedingQuestion, BreedingRest } from '@/core/batches/domain/breedingStep';
import { type BreedingDraft, type BreedingErrors, calvesAtFootText, passingFemales } from '@/core/batches/domain/rules/breedingAnswers';
import PregnantPickerDialog from './PregnantPickerDialog';

interface BreedingRestFieldsProps {
	question: BreedingQuestion;
	draft: BreedingDraft;
	errors: BreedingErrors;
	onChange: (patch: Partial<BreedingDraft>) => void;
}

/** «Pasan 20 de 30», which ones, and what happens with the others. */
export default function BreedingRestFields({ question, draft, errors, onChange }: BreedingRestFieldsProps) {
	const [choosing, setChoosing] = useState(false);
	const total = question.females.length;
	const passing = passingFemales(question, draft);
	const others = total - passing.length;
	const calves = calvesAtFootText(passing);

	return (
		<Box sx={{ mt: 1 }}>
			{total > 1 && (
				<Stack
					direction="row"
					spacing={1.5}
					alignItems="center"
				>
					<Typography sx={{ fontSize: 'data', fontWeight: 600 }}>
						{others === 0 ? `Pasan todas (${total})` : `Pasan ${passing.length} de ${total}`}
					</Typography>
					<Button
						size="small"
						onClick={() => setChoosing(true)}
						sx={{ textTransform: 'none', fontWeight: 600 }}
					>
						Elegir cuáles
					</Button>
				</Stack>
			)}
			{calves && <Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>{calves}</Typography>}
			{errors.caravan_ids && <FormHelperText error>{errors.caravan_ids}</FormHelperText>}

			{others > 0 && (
				<Box sx={{ mt: 0.5 }}>
					<Typography sx={{ fontSize: 'data' }}>
						{others === 1 ? 'La otra:' : `Las otras ${others}:`}
					</Typography>
					<RadioGroup
						row
						value={draft.rest ?? ''}
						onChange={(e) => onChange({ rest: e.target.value as BreedingRest })}
					>
						<FormControlLabel
							value="FOR_SALE"
							control={<Radio size="small" />}
							label={
								<Typography sx={{ fontSize: 'data' }}>
									{others === 1 ? 'Es para venta' : 'Son para venta'}
								</Typography>
							}
						/>
						<FormControlLabel
							value="LATER"
							control={<Radio size="small" />}
							label={<Typography sx={{ fontSize: 'data' }}>Decidir después</Typography>}
						/>
					</RadioGroup>
					{errors.rest && <FormHelperText error>{errors.rest}</FormHelperText>}
				</Box>
			)}

			{choosing && (
				<PregnantPickerDialog
					batchName={question.batch_name}
					females={question.females}
					chosenIds={passing.map((female) => female.caravan_id)}
					onClose={() => setChoosing(false)}
					onChosen={(ids) => {
						onChange({ chosenIds: ids.length === total ? null : ids });
						setChoosing(false);
					}}
				/>
			)}
		</Box>
	);
}

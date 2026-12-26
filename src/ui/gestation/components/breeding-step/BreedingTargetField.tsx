import { MenuItem, TextField } from '@mui/material';
import type { BreedingQuestion } from '@/core/batches/domain/breedingStep';
import { useOwnActiveBatches } from '@/features/batches/hooks/useOwnActiveBatches';
import { type BreedingDraft, type BreedingErrors, passingFemales } from '@/core/batches/domain/rules/breedingAnswers';

interface BreedingTargetFieldProps {
	question: BreedingQuestion;
	draft: BreedingDraft;
	errors: BreedingErrors;
	onChange: (patch: Partial<BreedingDraft>) => void;
}

const fieldSx = {
	ml: 3.5,
	my: 0.75,
	width: 'calc(100% - 28px)',
	'& .MuiFilledInput-root': { bgcolor: 'action.hover' }
};

/** The Cría batch they go to: picked from the list, or the name of the new one. */
export default function BreedingTargetField({ question, draft, errors, onChange }: BreedingTargetFieldProps) {
	const { batches } = useOwnActiveBatches();

	if (draft.answer === 'EXISTING_BATCH') {
		const target = question.targets.find((option) => option.id === draft.targetBatchId);
		const passing = passingFemales(question, draft).length;
		const elsewhere =
			target && !target.same_paddock && target.paddock_name
				? `${passing === 1 ? 'Va' : `Las ${passing} van`} a figurar en el potrero ${target.paddock_name}.`
				: undefined;

		return (
			<TextField
				select
				size="small"
				variant="filled"
				label="Lote de Cría"
				value={target?.id ?? ''}
				onChange={(e) => onChange({ targetBatchId: Number(e.target.value) })}
				error={!!errors.target_batch_id}
				helperText={errors.target_batch_id ?? elsewhere}
				sx={fieldSx}
			>
				{question.targets.map((option) => (
					<MenuItem
						key={option.id}
						value={option.id}
					>
						{option.name}
						{option.paddock_name ? ` · ${option.paddock_name}` : ' · sin potrero'}
					</MenuItem>
				))}
			</TextField>
		);
	}

	const name = draft.newBatchName.trim().toLowerCase();
	const repeated = name !== '' && batches.some((batch) => batch.name.trim().toLowerCase() === name);

	return (
		<TextField
			size="small"
			variant="filled"
			label="Nombre del lote nuevo"
			value={draft.newBatchName}
			onChange={(e) => onChange({ newBatchName: e.target.value })}
			inputProps={{ maxLength: 100 }}
			error={!!errors.new_batch_name}
			helperText={
				errors.new_batch_name ??
				(repeated ? 'Ya hay un lote con ese nombre: conviene ponerle otro.' : undefined)
			}
			sx={fieldSx}
		/>
	);
}

import { useMemo, useState } from 'react';
import { Alert, Box, CircularProgress, Stack, TextField } from '@mui/material';
import { toast } from 'sonner';
import { useBreedingQuestion, usePassToBreeding } from '@/features/batches/hooks/useBreedingStep';
import BreedingStepSection from '@/ui/gestation/components/breeding-step/BreedingStepSection';
import { useBreedingAnswers } from '@/ui/gestation/components/breeding-step/useBreedingAnswers';
import { localTodayIso } from '@/ui/tasks/components/taskFormat';
import BreedingStepDialogFrame from './BreedingStepDialogFrame';

interface PassToBreedingDialogProps {
	batch: { id: number; name: string };
	onClose: () => void;
}

interface ApiProblem {
	response?: { data?: { message?: string; errors?: Record<string, string[]> } };
}

/** «Pasar a Cría» from a Recría batch: the questions of the closing, with the day it happened. */
export default function PassToBreedingDialog({ batch, onClose }: PassToBreedingDialogProps) {
	const { data: question, isLoading, isError } = useBreedingQuestion(batch.id);
	const questions = useMemo(() => (question ? [question] : []), [question]);
	const answers = useBreedingAnswers(questions);
	const pass = usePassToBreeding();
	const [date, setDate] = useState(localTodayIso);
	const [problem, setProblem] = useState<string | null>(null);
	const draft = answers.draftOf(batch.id);
	// Staying is not a movement: it has no day.
	const steps = draft.answer !== null && draft.answer !== 'FOR_SALE' && draft.answer !== 'LATER';
	const dateError = answers.errorsOf(batch.id).date;

	const submit = () => {
		setProblem(null);

		if (!answers.validate()) return;

		pass.mutate(
			{ date, step: answers.payload()[0] },
			{
				onSuccess: (result) => {
					toast.success(result.message);
					onClose();
				},
				onError: (error) => {
					const body = (error as ApiProblem).response?.data;

					if (!answers.flag(body?.errors))
						setProblem(body?.message ?? 'No se pudo registrar el paso a Cría.');
				}
			}
		);
	};

	return (
		<BreedingStepDialogFrame
			title="Pasar a Cría"
			onClose={onClose}
			confirm={
				question
					? {
							label: 'Confirmar',
							pendingLabel: 'Guardando...',
							pending: pass.isPending,
							onClick: submit
						}
					: undefined
			}
		>
			{isLoading && (
				<Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
					<CircularProgress size={24} />
				</Box>
			)}
			{isError && <Alert severity="error">No se pudo leer qué animales pueden pasar a Cría.</Alert>}
			{question === null && (
				<Alert severity="info">
					{batch.name} no tiene preñadas ni paridas para pasar a Cría. Las de un servicio en curso se deciden
					al cerrar su tacto.
				</Alert>
			)}
			{question && (
				<Stack spacing={2}>
					{problem && <Alert severity="error">{problem}</Alert>}
					<BreedingStepSection
						question={question}
						answers={answers}
					/>
					{steps && (
						<TextField
							type="date"
							label="Fecha en que pasan"
							variant="filled"
							value={date}
							onChange={(event) => {
								setDate(event.target.value);
								answers.update(batch.id, {});
							}}
							inputProps={{ max: localTodayIso() }}
							InputLabelProps={{ shrink: true }}
							error={!!dateError}
							helperText={dateError}
							sx={{ maxWidth: 260, bgcolor: 'action.hover' }}
						/>
					)}
				</Stack>
			)}
		</BreedingStepDialogFrame>
	);
}

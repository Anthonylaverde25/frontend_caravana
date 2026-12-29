import { useState } from 'react';
import { Alert, Box, CircularProgress, FormControlLabel, Radio, RadioGroup, Stack, TextField } from '@mui/material';
import { toast } from 'sonner';
import type { StandingBreedingStep } from '@/core/batches/domain/breedingStep';
import { useBreedingStepVoidPreview, useVoidBreedingStep } from '@/features/batches/hooks/useBreedingStep';
import { filledInputProps } from '@/ui/weaning-orders/components/form/formStyles';
import BreedingStepDialogFrame from './BreedingStepDialogFrame';
import VoidBreedingStepEffects from './VoidBreedingStepEffects';
import { standingStepLabel } from './standingStepLabel';

interface VoidBreedingStepDialogProps {
	/** With several, the user says which one first. */
	steps: StandingBreedingStep[];
	onClose: () => void;
}

interface ApiProblem {
	response?: { data?: { message?: string } };
}

/** «Deshacer paso a Cría» (or a Recría, from Invernada): what goes back where, or why it cannot be undone, and the reason. */
export default function VoidBreedingStepDialog({ steps, onClose }: VoidBreedingStepDialogProps) {
	const [stepId, setStepId] = useState<number | null>(steps.length === 1 ? steps[0].id : null);
	const { data: preview, isLoading, isError } = useBreedingStepVoidPreview(stepId);
	const undo = useVoidBreedingStep();
	const [reason, setReason] = useState('');
	const [reasonError, setReasonError] = useState<string | null>(null);
	const [problem, setProblem] = useState<string | null>(null);

	const step = steps.find((s) => s.id === stepId);
	const title = step ? `Deshacer paso a ${step.to_activity_name}` : 'Deshacer paso';

	const submit = () => {
		setProblem(null);

		if (stepId === null) {
			setProblem('Elegí qué paso se deshace.');
			return;
		}

		if (!reason.trim()) {
			setReasonError('Indicá el motivo.');
			return;
		}

		undo.mutate(
			{ stepId, reason: reason.trim() },
			{
				onSuccess: (result) => {
					toast.success(result.message);
					onClose();
				},
				onError: (error) =>
					setProblem((error as ApiProblem).response?.data?.message ?? 'No se pudo deshacer el paso.')
			}
		);
	};

	return (
		<BreedingStepDialogFrame
			title={title}
			onClose={onClose}
			confirm={
				stepId === null || preview?.can_void
					? {
							label: 'Deshacer paso',
							pendingLabel: 'Deshaciendo...',
							pending: undo.isPending,
							danger: true,
							onClick: submit
						}
					: undefined
			}
		>
			<Stack spacing={2}>
				{problem && <Alert severity="error">{problem}</Alert>}
				{steps.length > 1 && (
					<RadioGroup
						value={stepId ?? ''}
						onChange={(event) => {
							setStepId(Number(event.target.value));
							setProblem(null);
						}}
					>
						{steps.map((step) => (
							<FormControlLabel
								key={step.id}
								value={step.id}
								control={<Radio size="small" />}
								label={standingStepLabel(step)}
							/>
						))}
					</RadioGroup>
				)}
				{isLoading && (
					<Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
						<CircularProgress size={24} />
					</Box>
				)}
				{isError && <Alert severity="error">No se pudo leer qué se deshace.</Alert>}
				{preview && <VoidBreedingStepEffects preview={preview} />}
				{preview?.can_void && (
					<TextField
						label="Motivo"
						placeholder="Era otro lote, se decidió dejarlas donde estaban…"
						variant="filled"
						fullWidth
						multiline
						minRows={2}
						value={reason}
						onChange={(event) => {
							setReason(event.target.value);
							setReasonError(null);
						}}
						InputProps={filledInputProps}
						error={!!reasonError}
						helperText={reasonError}
					/>
				)}
			</Stack>
		</BreedingStepDialogFrame>
	);
}

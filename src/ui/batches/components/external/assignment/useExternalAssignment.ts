import { useState } from 'react';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { ExternalAssignmentRejectedError } from '@/core/batches/domain/errors/ExternalAssignmentErrors';
import { useAssignExternalCaravans } from '@/features/batches/hooks/useAssignExternalCaravans';

const ASSIGN_ERROR = 'No se pudieron asignar las caravanas. Intente de nuevo.';

const reasonOf = (refusal: unknown): string => (refusal as ExternalAssignmentRejectedError).reason ?? ASSIGN_ERROR;

/**
 * Sending the marked animals to an own batch: one that exists is chosen and confirmed; one created
 * on the way receives them as soon as it exists.
 */
export function useExternalAssignment(selectedIds: number[], onAssigned: () => void) {
	const assign = useAssignExternalCaravans();
	const [target, setTarget] = useState<Batch | null>(null);
	const [step, setStep] = useState<'picking' | 'creating' | 'confirming' | null>(null);
	const [success, setSuccess] = useState<string | null>(null);
	// Shown inside the confirmation while it is open, otherwise above the list.
	const [error, setError] = useState<string | null>(null);

	const send = async (batchId: number, fallback: string) => {
		setSuccess(null);
		setError(null);

		const message = await assign.mutateAsync({
			caravan_ids: selectedIds,
			target_batch_id: batchId,
			entry_date: new Date().toISOString().split('T')[0]
		});

		setSuccess(message ?? fallback);
		onAssigned();
	};

	return {
		isPending: assign.isPending,
		target,
		step,
		success,
		error,
		dismissSuccess: () => setSuccess(null),
		dismissError: () => setError(null),
		startPicking: () => setStep('picking'),
		startCreating: () => setStep('creating'),
		/** Leaves the step it is given, unless the flow already went on to another. */
		leave: (from: 'picking' | 'creating') => setStep((current) => (current === from ? null : current)),
		pick: (batch: Batch) => {
			setTarget(batch);
			setError(null);
			setStep('confirming');
		},
		cancelConfirm: () => {
			setStep(null);
			setError(null);
		},
		confirm: async () => {
			if (!target || selectedIds.length === 0) return;

			try {
				await send(target.id as number, `Se han transferido ${selectedIds.length} caravanas con éxito.`);
				setStep(null);
			} catch (refusal) {
				setError(reasonOf(refusal));
			}
		},
		assignToCreated: async (created: Batch | undefined) => {
			if (!created?.id || selectedIds.length === 0) return;

			try {
				await send(
					created.id,
					`Se han transferido ${selectedIds.length} caravanas con éxito al lote "${created.name}".`
				);
			} catch (refusal) {
				// The batch exists already: creating it again would leave two.
				setError(`El lote se creó, pero las caravanas no se asignaron: ${reasonOf(refusal)}`);
			}
		}
	};
}

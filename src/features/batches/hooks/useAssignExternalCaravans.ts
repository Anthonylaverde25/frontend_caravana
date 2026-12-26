import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ExternalAssignmentRejectedError } from '@/core/batches/domain/errors/ExternalAssignmentErrors';
import type { ExternalAssignment } from '@/core/batches/domain/repositories/IExternalAssignmentRepository';
import { externalAssignmentRepository } from '../externalAssignmentRepository';

/** Purchased animals into an own batch. Answers what the server said, when it said something. */
export function useAssignExternalCaravans() {
	const queryClient = useQueryClient();

	return useMutation<string | null, ExternalAssignmentRejectedError, ExternalAssignment>({
		mutationFn: (assignment) => externalAssignmentRepository.assignToOwn(assignment),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['batches'] });
			queryClient.invalidateQueries({ queryKey: ['activities'] });
			queryClient.invalidateQueries({ queryKey: ['caravans'] });
			queryClient.invalidateQueries({ queryKey: ['suppliers'] });
			// A female entering or leaving a service batch opens or closes her exposure to its bulls.
			queryClient.invalidateQueries({ queryKey: ['service-orders'] });
		}
	});
}

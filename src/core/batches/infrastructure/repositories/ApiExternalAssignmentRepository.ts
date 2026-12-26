import axiosInstance from '@/utils/axios';
import { apiErrorMessage } from '@/core/veterinary/domain/apiErrorMessage';
import { ExternalAssignmentRejectedError } from '../../domain/errors/ExternalAssignmentErrors';
import type {
	ExternalAssignment,
	IExternalAssignmentRepository
} from '../../domain/repositories/IExternalAssignmentRepository';

export class ApiExternalAssignmentRepository implements IExternalAssignmentRepository {
	async assignToOwn(assignment: ExternalAssignment): Promise<string | null> {
		try {
			const response = await axiosInstance.post<{ message?: string }>('/batches/assign-to-own', assignment);

			return response.data.message || null;
		} catch (error) {
			throw new ExternalAssignmentRejectedError(apiErrorMessage(error, '') || null);
		}
	}
}

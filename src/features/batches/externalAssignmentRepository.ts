import type { IExternalAssignmentRepository } from '@/core/batches/domain/repositories/IExternalAssignmentRepository';
import { ApiExternalAssignmentRepository } from '@/core/batches/infrastructure/repositories/ApiExternalAssignmentRepository';

/** The one place that says where purchased animals are assigned: the hooks only know the contract. */
export const externalAssignmentRepository: IExternalAssignmentRepository = new ApiExternalAssignmentRepository();

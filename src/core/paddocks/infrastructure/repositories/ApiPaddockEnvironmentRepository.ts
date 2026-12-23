import axiosInstance from '@/utils/axios';
import type { PaddockEnvironment, PaddockEnvironmentDraft } from '../../domain/entities/PaddockEnvironment';
import type { IPaddockEnvironmentRepository } from '../../domain/repositories/IPaddockEnvironmentRepository';
import { PaddockEnvironmentMapper, type RawPaddockEnvironment } from '../mappers/PaddockEnvironmentMapper';

export class ApiPaddockEnvironmentRepository implements IPaddockEnvironmentRepository {
	async save(paddockId: number, environments: PaddockEnvironmentDraft[]): Promise<PaddockEnvironment[]> {
		const response = await axiosInstance.put<RawPaddockEnvironment[]>(
			`/paddocks/${paddockId}/environments`,
			PaddockEnvironmentMapper.drafts(environments)
		);
		return response.data.map(PaddockEnvironmentMapper.environment);
	}
}

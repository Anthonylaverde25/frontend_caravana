import axiosInstance from '@/utils/axios';
import type { PaddockWaterlogging, PaddockWaterloggingDraft } from '../../domain/entities/PaddockWaterlogging';
import type { IPaddockWaterloggingRepository } from '../../domain/repositories/IPaddockWaterloggingRepository';
import { PaddockWaterloggingMapper, type RawPaddockWaterlogging } from '../mappers/PaddockWaterloggingMapper';

export class ApiPaddockWaterloggingRepository implements IPaddockWaterloggingRepository {
	async history(paddockId: number): Promise<PaddockWaterlogging[]> {
		const response = await axiosInstance.get<RawPaddockWaterlogging[]>(`/paddocks/${paddockId}/waterloggings`);
		return response.data.map(PaddockWaterloggingMapper.waterlogging);
	}

	async save(paddockId: number, id: number | null, draft: PaddockWaterloggingDraft): Promise<PaddockWaterlogging> {
		const url = `/paddocks/${paddockId}/waterloggings`;
		const body = PaddockWaterloggingMapper.draft(draft);
		const response =
			id === null
				? await axiosInstance.post<RawPaddockWaterlogging>(url, body)
				: await axiosInstance.put<RawPaddockWaterlogging>(`${url}/${id}`, body);
		return PaddockWaterloggingMapper.waterlogging(response.data);
	}

	async remove(paddockId: number, id: number): Promise<void> {
		await axiosInstance.delete(`/paddocks/${paddockId}/waterloggings/${id}`);
	}
}

import axiosInstance from '@/utils/axios';
import type { PaddockWaterTableDraft, PaddockWaterTableReading } from '../../domain/entities/PaddockWaterTable';
import type { IPaddockWaterTableRepository } from '../../domain/repositories/IPaddockWaterTableRepository';
import { PaddockWaterTableMapper, type RawPaddockWaterTableReading } from '../mappers/PaddockWaterTableMapper';

export class ApiPaddockWaterTableRepository implements IPaddockWaterTableRepository {
	async history(paddockId: number): Promise<PaddockWaterTableReading[]> {
		const response = await axiosInstance.get<RawPaddockWaterTableReading[]>(
			`/paddocks/${paddockId}/water-table-readings`
		);
		return response.data.map(PaddockWaterTableMapper.reading);
	}

	async save(paddockId: number, id: number | null, draft: PaddockWaterTableDraft): Promise<PaddockWaterTableReading> {
		const url = `/paddocks/${paddockId}/water-table-readings`;
		const body = PaddockWaterTableMapper.draft(draft);
		const response =
			id === null
				? await axiosInstance.post<RawPaddockWaterTableReading>(url, body)
				: await axiosInstance.put<RawPaddockWaterTableReading>(`${url}/${id}`, body);
		return PaddockWaterTableMapper.reading(response.data);
	}

	async remove(paddockId: number, id: number): Promise<void> {
		await axiosInstance.delete(`/paddocks/${paddockId}/water-table-readings/${id}`);
	}
}

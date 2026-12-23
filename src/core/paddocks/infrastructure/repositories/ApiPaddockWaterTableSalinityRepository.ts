import axiosInstance from '@/utils/axios';
import type {
	PaddockWaterTableSalinities,
	PaddockWaterTableSalinity,
	PaddockWaterTableSalinityDraft
} from '../../domain/entities/PaddockWaterTableSalinity';
import type { IPaddockWaterTableSalinityRepository } from '../../domain/repositories/IPaddockWaterTableSalinityRepository';
import {
	PaddockWaterTableSalinityMapper,
	type RawPaddockWaterTableSalinities,
	type RawPaddockWaterTableSalinity
} from '../mappers/PaddockWaterTableSalinityMapper';

export class ApiPaddockWaterTableSalinityRepository implements IPaddockWaterTableSalinityRepository {
	async history(paddockId: number): Promise<PaddockWaterTableSalinities> {
		const response = await axiosInstance.get<RawPaddockWaterTableSalinities>(
			`/paddocks/${paddockId}/water-table-salinities`
		);
		return PaddockWaterTableSalinityMapper.history(response.data);
	}

	async save(
		paddockId: number,
		id: number | null,
		draft: PaddockWaterTableSalinityDraft
	): Promise<PaddockWaterTableSalinity> {
		const url = `/paddocks/${paddockId}/water-table-salinities`;
		const body = PaddockWaterTableSalinityMapper.draft(draft);
		const response =
			id === null
				? await axiosInstance.post<RawPaddockWaterTableSalinity>(url, body)
				: await axiosInstance.put<RawPaddockWaterTableSalinity>(`${url}/${id}`, body);
		return PaddockWaterTableSalinityMapper.sample(response.data);
	}

	async remove(paddockId: number, id: number): Promise<void> {
		await axiosInstance.delete(`/paddocks/${paddockId}/water-table-salinities/${id}`);
	}
}

import axiosInstance from '@/utils/axios';
import type { CoverForageDraft, PaddockCover, PaddockCoverDraft } from '../../domain/entities/PaddockCover';
import type { IPaddockCoverRepository } from '../../domain/repositories/IPaddockCoverRepository';
import { PaddockCoverMapper, type RawPaddockCover } from '../mappers/PaddockCoverMapper';

export class ApiPaddockCoverRepository implements IPaddockCoverRepository {
	async history(paddockId: number): Promise<PaddockCover[]> {
		const response = await axiosInstance.get<RawPaddockCover[]>(`/paddocks/${paddockId}/covers`);
		return response.data.map(PaddockCoverMapper.cover);
	}

	async register(paddockId: number, draft: PaddockCoverDraft): Promise<PaddockCover> {
		const response = await axiosInstance.post<RawPaddockCover>(
			`/paddocks/${paddockId}/covers`,
			PaddockCoverMapper.draft(draft)
		);
		return PaddockCoverMapper.cover(response.data);
	}

	async correctForages(paddockId: number, coverId: number, forages: CoverForageDraft[]): Promise<PaddockCover> {
		const response = await axiosInstance.put<RawPaddockCover>(`/paddocks/${paddockId}/covers/${coverId}/forages`, {
			forages: PaddockCoverMapper.forages(forages)
		});
		return PaddockCoverMapper.cover(response.data);
	}

	async remove(paddockId: number, coverId: number): Promise<void> {
		await axiosInstance.delete(`/paddocks/${paddockId}/covers/${coverId}`);
	}
}

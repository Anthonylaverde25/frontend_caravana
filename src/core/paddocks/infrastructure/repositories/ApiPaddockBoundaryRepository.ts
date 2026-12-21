/* eslint-disable @typescript-eslint/no-explicit-any */
import axiosInstance from '@/utils/axios';
import { DrawnBoundary, GeoRing, PaddockBoundaryMap } from '../../domain/entities/PaddockBoundary';
import { IPaddockBoundaryRepository } from '../../domain/repositories/IPaddockBoundaryRepository';
import { PaddockBoundaryMapper } from '../mappers/PaddockBoundaryMapper';

export class ApiPaddockBoundaryRepository implements IPaddockBoundaryRepository {
	async list(): Promise<PaddockBoundaryMap> {
		const response = await axiosInstance.get<any>('/paddocks/boundaries');
		return PaddockBoundaryMapper.map(response.data);
	}

	async draw(paddockId: number, ring: GeoRing): Promise<DrawnBoundary> {
		const response = await axiosInstance.put<any>(`/paddocks/${paddockId}/boundary`, {
			geometry: { type: 'Polygon', coordinates: [ring] }
		});
		return PaddockBoundaryMapper.drawn(response.data);
	}

	async remove(paddockId: number): Promise<void> {
		await axiosInstance.delete(`/paddocks/${paddockId}/boundary`);
	}
}

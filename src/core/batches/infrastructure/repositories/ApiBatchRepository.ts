import axiosInstance from '@/utils/axios';
import { Batch, BatchStartPlace } from '../../domain/entities/Batch';
import type { AnimalOutOfBatchType } from '../../domain/entities/AnimalOutOfBatchType';
import type { BatchCategoryWeightPoint, BatchOverview } from '../../domain/entities/BatchOverview';
import { IBatchRepository } from '../../domain/repositories/IBatchRepository';
import { BatchMapper } from '../mappers/BatchMapper';

export class ApiBatchRepository implements IBatchRepository {
  async findAll(farmId?: number, batchType?: string, scope?: 'own' | 'external' | 'all'): Promise<Batch[]> {
    const params: any = {};
    if (farmId) params.farm_id = farmId;
    if (batchType) params.batch_type = batchType;
    if (scope && scope !== 'all') params.scope = scope;
    const response = await axiosInstance.get<any>('/batches', { params });
    const rawList = Array.isArray(response.data) ? response.data : (response.data?.data ?? []);
    // Map raw DTOs to Rich Entities
    return rawList.map(BatchMapper.toDomain);
  }

  /** The animals whose batch type no longer receives them, of one batch or of all. */
  async findAnimalsOutOfType(batchId?: number): Promise<AnimalOutOfBatchType[]> {
    const response = await axiosInstance.get<{ data: AnimalOutOfBatchType[] }>('/batches/out-of-type', {
      params: batchId ? { batch_id: batchId } : undefined
    });
    return response.data.data ?? [];
  }

  async findById(id: number): Promise<Batch> {
    const response = await axiosInstance.get<any>(`/batches/${id}`);
    return BatchMapper.toDomain(response.data);
  }

  async create(batch: Batch, place?: BatchStartPlace): Promise<Batch> {
    const dto = BatchMapper.toDTO(batch);
    const response = await axiosInstance.post<any>('/batches', { ...dto, ...place });
    return BatchMapper.toDomain(response.data);
  }

  async changeActivity(id: number, activityId: number, weight?: number): Promise<Batch> {
    const response = await axiosInstance.patch<any>(`/batches/${id}/activity`, { 
      activity_id: activityId,
      weight: weight
    });
    return BatchMapper.toDomain(response.data);
  }

  async changeManagement(id: number, isConfined: boolean): Promise<Batch> {
    const response = await axiosInstance.patch<any>(`/batches/${id}/management`, {
      is_confined: isConfined
    });
    return BatchMapper.toDomain(response.data);
  }

  async getWeightHistory(id: number): Promise<any[]> {
    const response = await axiosInstance.get<any[]>(`/batches/${id}/weights`);
    return response.data;
  }

  async getCategoryWeightSeries(id: number): Promise<BatchCategoryWeightPoint[]> {
    const response = await axiosInstance.get<BatchCategoryWeightPoint[]>(`/batches/${id}/weights/by-category`);
    return response.data;
  }

  async getOverview(id: number): Promise<BatchOverview> {
    const response = await axiosInstance.get<any>(`/batches/${id}/overview`);
    return response.data?.data ?? response.data;
  }
}

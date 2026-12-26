import type { PedigreeResponse } from '@/core/genetics';
import { CaravanWeightRecord, RecordCaravanWeightPayload } from '@/core/weighing/domain/entities/Weighing';
import axiosInstance from '@/utils/axios';
import {
  Caravan,
  CreateCaravanRequest,
  PhysiologicalStateDTO,
  RegisterAbortionRequest,
  RegisterBirthDTO
} from '../../domain/entities/Caravan';
import type { ReproductiveHistory } from '../../domain/entities/ReproductiveHistory';
import type { CaravanDatasheet } from '../../domain/entities/CaravanDatasheet';
import { CaravanSummaryPage, CaravanSummaryQuery } from '../../domain/entities/CaravanSummary';
import { TagCalvesPayload, UntaggedCalf } from '../../domain/entities/UntaggedCalf';
import { DeathBatchOption, DeathCause, RegisterDeathPayload } from '../../domain/entities/Death';
import { CastrationCandidates, CategoryChange, RegisterCastrationPayload } from '../../domain/entities/Castration';
import {
  DehorningCandidate,
  DehorningCandidates,
  RegisterDehorningPayload,
} from '../../domain/entities/Dehorning';
import type {
  CaravanCategoryOptions,
  ChangeCaravanCategoryPayload,
  ChangeCaravanCategoryResult
} from '../../domain/entities/CategoryChangeRequest';
import { ICaravanRepository } from '../../domain/repositories/ICaravanRepository';
import { answerOf } from '../caravanRefusal';
import { CaravanMapper } from '../mappers/CaravanMapper';

/**
 * ApiCaravanRepository
 * Infrastructure implementation of ICaravanRepository.
 * Communicates with the Laravel backend via Axios.
 * The X-Company-ID header is injected globally by CompanyContext,
 * which triggers the BelongsToCompany global scope on the backend.
 */
export class ApiCaravanRepository implements ICaravanRepository {
  async findAll(companyId?: number, scope?: 'own' | 'external' | 'all'): Promise<Caravan[]> {
    const headers: Record<string, string> = {};
    if (companyId) {
      headers['X-Company-ID'] = companyId.toString();
    }
    const params: Record<string, string> = {};
    if (scope) {
      params['scope'] = scope;
    }
    const response = await axiosInstance.get<any>('/caravans', { headers, params });
    const rawList = Array.isArray(response.data) ? response.data : (response.data?.data ?? []);
    return rawList.map(CaravanMapper.toDomain);
  }


  async upsert(data: CreateCaravanRequest): Promise<{ action: string; id: number; warnings?: string[] }> {
    const response = await axiosInstance.post<{ action: string; id: number; warnings?: string[] }>(
      '/caravans',
      data,
    );

    return response.data;
  }

  async bulkUpsert(data: CreateCaravanRequest[]): Promise<{ warnings: string[] }> {
    const response = await axiosInstance.post<{ warnings?: string[] }>('/caravans/bulk', { caravans: data });

    return { warnings: response.data.warnings ?? [] };
  }

  async bulkRegisterBirth(births: RegisterBirthDTO[]): Promise<void> {
    await axiosInstance.post('/caravans/bulk-birth', { births });
  }

  async delete(id: number): Promise<void> {
    await axiosInstance.delete(`/caravans/${id}`);
  }

  async getWeights(id: number): Promise<CaravanWeightRecord[]> {
    const response = await axiosInstance.get<CaravanWeightRecord[]>(`/caravans/${id}/weights`);
    return response.data;
  }

  async recordWeight(id: number, data: RecordCaravanWeightPayload): Promise<void> {
    await axiosInstance.post(`/caravans/${id}/weights`, data);
  }

  async bulkRecordWeights(weights: any[]): Promise<void> {
    await axiosInstance.post('/caravans/bulk-weights', { weights });
  }

  async getPedigree(id: number, generations = 3): Promise<PedigreeResponse> {
    const response = await axiosInstance.get<PedigreeResponse>(`/caravans/${id}/pedigree`, {
      params: { generations },
    });
    return response.data;
  }

  async findById(id: number): Promise<Caravan> {
    const response = await axiosInstance.get<{ data: any }>(`/caravans/${id}`);
    return CaravanMapper.toDomain(response.data.data);
  }

  async getDatasheet(caravanId: number | string): Promise<CaravanDatasheet> {
    const response = await axiosInstance.get<{ data: CaravanDatasheet }>(`/caravans/${caravanId}/datasheet`);
    return response.data.data;
  }

  async findSummary(params: CaravanSummaryQuery): Promise<CaravanSummaryPage> {
    const headers: Record<string, string> = {};
    if (params.companyId) {
      headers['X-Company-ID'] = params.companyId.toString();
    }
    const queryParams: Record<string, any> = {};
    if (params.scope) queryParams.scope = params.scope;
    if (params.batchId !== undefined && params.batchId !== '') queryParams.batch_id = params.batchId;
    if (params.search) queryParams.search = params.search;
    if (params.sex && params.sex !== 'ALL') queryParams.sex = params.sex;
    if (params.page) queryParams.page = params.page;
    if (params.perPage) queryParams.per_page = params.perPage;
    if (params.sort && params.sort !== 'identification') queryParams.sort = params.sort;
    if (params.categoryId) queryParams.category_id = params.categoryId;
    if (params.gestation) queryParams.gestation = params.gestation;

    const response = await axiosInstance.get<any>('/caravans/summary', {
      headers,
      params: queryParams,
    });

    return {
      data: response.data.data || [],
      meta: response.data.meta || {
        current_page: 1,
        last_page: 1,
        per_page: params.perPage || 25,
        total: (response.data.data || []).length,
      },
    };
  }

  async listUntaggedCalves(batchId: number): Promise<UntaggedCalf[]> {
    const response = await axiosInstance.get<{ data: UntaggedCalf[] }>(`/batches/${batchId}/untagged-calves`);
    return response.data.data;
  }

  async tagCalves(payload: TagCalvesPayload): Promise<void> {
    await answerOf(axiosInstance.post('/caravans/tag', payload));
  }

  async listDeathCauses(): Promise<DeathCause[]> {
    const response = await axiosInstance.get<{ data: DeathCause[] }>('/death-causes');
    return response.data.data;
  }

  async listDeathBatches(): Promise<DeathBatchOption[]> {
    const response = await axiosInstance.get<{ data: DeathBatchOption[] }>('/death-batches');
    return response.data.data;
  }

  async registerDeath(payload: RegisterDeathPayload): Promise<void> {
    await answerOf(axiosInstance.post('/caravans/deaths', payload));
  }

  async listCastrationCandidates(batchId: number): Promise<CastrationCandidates> {
    const response = await axiosInstance.get<{ data: any[]; steer_age_limit_months: number }>(
      `/batches/${batchId}/castration-candidates`
    );
    return {
      candidates: response.data.data,
      steer_age_limit_months: response.data.steer_age_limit_months,
    };
  }

  async registerCastration(payload: RegisterCastrationPayload): Promise<void> {
    await answerOf(axiosInstance.post('/caravans/castrations', payload));
  }

  async voidCastration(id: number, reason?: string | null): Promise<void> {
    await answerOf(axiosInstance.post(`/caravans/castrations/${id}/void`, { reason }));
  }

  async listDehorningCandidates(batchId: number): Promise<DehorningCandidates> {
    const response = await axiosInstance.get<{ data?: DehorningCandidate[]; candidates?: DehorningCandidate[] }>(
      `/batches/${batchId}/dehorning-candidates`
    );
    return {
      candidates: response.data.data ?? response.data.candidates ?? [],
    };
  }

  async registerDehorning(payload: RegisterDehorningPayload): Promise<void> {
    await answerOf(axiosInstance.post('/caravans/dehornings', payload));
  }

  async voidDehorning(id: number, reason?: string | null): Promise<void> {
    await answerOf(axiosInstance.post(`/caravans/dehornings/${id}/void`, { reason }));
  }

  async listCategoryChanges(caravanId: number): Promise<CategoryChange[]> {
    const response = await axiosInstance.get<{ data: CategoryChange[] }>(
      `/caravans/${caravanId}/category-changes`
    );
    return response.data.data;
  }

  async getCategoryOptions(caravanId: number): Promise<CaravanCategoryOptions> {
    const response = await axiosInstance.get<{ data: CaravanCategoryOptions }>(
      `/caravans/${caravanId}/category-options`
    );
    return response.data.data;
  }

  async changeCategory(payload: ChangeCaravanCategoryPayload): Promise<ChangeCaravanCategoryResult[]> {
    const response = await answerOf(
      axiosInstance.post<{ data: ChangeCaravanCategoryResult[] }>('/caravans/category-changes', payload)
    );
    return response.data.data;
  }

  async registerAbortion(caravanId: number, payload: RegisterAbortionRequest): Promise<PhysiologicalStateDTO | null> {
    const response = await answerOf(axiosInstance.post(`/caravans/${caravanId}/abortion`, payload));
    const body = response.data?.data ?? response.data;

    return (body?.physiological_state as PhysiologicalStateDTO | null | undefined) ?? null;
  }

  async getReproductiveHistory(caravanId: number): Promise<ReproductiveHistory> {
    const response = await axiosInstance.get(`/caravans/${caravanId}/reproductive-history`);

    return response.data.data as ReproductiveHistory;
  }
}

import axiosInstance from '@/utils/axios';
import type {
	DescendantsResponse,
	InbreedingListParams,
	InbreedingListResponse,
	KinshipResponse,
	MatingSimulationParams,
	MatingSimulationResponse,
	PedigreeResponse,
} from '../../domain/entities/Genetics';
import type { IGeneticsRepository } from '../../domain/repositories/IGeneticsRepository';

export class ApiGeneticsRepository implements IGeneticsRepository {
	async getPedigree(caravanId: number, generations = 3): Promise<PedigreeResponse> {
		const response = await axiosInstance.get<PedigreeResponse>(`/caravans/${caravanId}/pedigree`, {
			params: { generations },
		});
		return response.data;
	}

	async getDescendants(caravanId: number, generations = 2): Promise<DescendantsResponse> {
		const response = await axiosInstance.get<DescendantsResponse>(`/caravans/${caravanId}/descendants`, {
			params: { generations },
		});
		return response.data;
	}

	async getKinship(aId: number, bId: number): Promise<KinshipResponse> {
		const response = await axiosInstance.get<KinshipResponse>('/genetics/kinship', {
			params: { a: aId, b: bId },
		});
		return response.data;
	}

	async simulateMatings(params: MatingSimulationParams): Promise<MatingSimulationResponse> {
		const searchParams = new URLSearchParams();
		params.bull_ids.forEach((id) => searchParams.append('bull_ids[]', String(id)));

		if (params.batch_id !== undefined) {
			searchParams.append('batch_id', String(params.batch_id));
		} else if (params.female_ids && params.female_ids.length > 0) {
			params.female_ids.forEach((id) => searchParams.append('female_ids[]', String(id)));
		}

		const response = await axiosInstance.get<MatingSimulationResponse>('/genetics/mating-simulation', {
			params: searchParams,
		});
		return response.data;
	}

	async listInbreeding(params: InbreedingListParams = {}): Promise<InbreedingListResponse> {
		const queryParams: Record<string, string | number> = {};
		if (params.batch_id !== undefined) queryParams.batch_id = params.batch_id;
		if (params.sex) queryParams.sex = params.sex;
		if (params.category_id !== undefined) queryParams.category_id = params.category_id;
		if (params.risk) queryParams.risk = params.risk;
		if (params.search && params.search.trim() !== '') queryParams.search = params.search.trim();
		if (params.in_herd_only !== undefined) {
			queryParams.in_herd_only = typeof params.in_herd_only === 'boolean' ? (params.in_herd_only ? 1 : 0) : params.in_herd_only;
		}
		if (params.page !== undefined) queryParams.page = params.page;
		if (params.per_page !== undefined) queryParams.per_page = params.per_page;

		const response = await axiosInstance.get<InbreedingListResponse>('/genetics/inbreeding', {
			params: queryParams,
		});
		return response.data;
	}
}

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

export class GetPedigreeUseCase {
	constructor(private readonly repository: IGeneticsRepository) {}

	execute(caravanId: number, generations = 3): Promise<PedigreeResponse> {
		return this.repository.getPedigree(caravanId, generations);
	}
}

export class GetDescendantsUseCase {
	constructor(private readonly repository: IGeneticsRepository) {}

	execute(caravanId: number, generations = 2): Promise<DescendantsResponse> {
		return this.repository.getDescendants(caravanId, generations);
	}
}

export class GetKinshipUseCase {
	constructor(private readonly repository: IGeneticsRepository) {}

	execute(aId: number, bId: number): Promise<KinshipResponse> {
		return this.repository.getKinship(aId, bId);
	}
}

export class SimulateMatingsUseCase {
	constructor(private readonly repository: IGeneticsRepository) {}

	execute(params: MatingSimulationParams): Promise<MatingSimulationResponse> {
		return this.repository.simulateMatings(params);
	}
}

export class ListInbreedingUseCase {
	constructor(private readonly repository: IGeneticsRepository) {}

	execute(params?: InbreedingListParams): Promise<InbreedingListResponse> {
		return this.repository.listInbreeding(params);
	}
}

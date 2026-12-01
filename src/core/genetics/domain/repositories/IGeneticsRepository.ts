import type {
	DescendantsResponse,
	InbreedingListParams,
	InbreedingListResponse,
	KinshipResponse,
	MatingSimulationParams,
	MatingSimulationResponse,
	PedigreeResponse,
} from '../entities/Genetics';

/**
 * Domain repository contract for the backend G1 genetics engine.
 * All operations are read-only GET queries scoped to the active company.
 */
export interface IGeneticsRepository {
	getPedigree(caravanId: number, generations?: number): Promise<PedigreeResponse>;
	getDescendants(caravanId: number, generations?: number): Promise<DescendantsResponse>;
	getKinship(aId: number, bId: number): Promise<KinshipResponse>;
	simulateMatings(params: MatingSimulationParams): Promise<MatingSimulationResponse>;
	listInbreeding(params?: InbreedingListParams): Promise<InbreedingListResponse>;
}

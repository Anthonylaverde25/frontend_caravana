import type { InbreedingListParams, MatingSimulationParams } from '@/core/genetics';

export const geneticsKeys = {
	all: (companyId: number | null | undefined) => ['genetics', companyId] as const,
	pedigree: (companyId: number | null | undefined, caravanId: number | null | undefined, generations: number) =>
		['genetics', companyId, 'pedigree', caravanId, generations] as const,
	descendants: (companyId: number | null | undefined, caravanId: number | null | undefined, generations: number) =>
		['genetics', companyId, 'descendants', caravanId, generations] as const,
	kinship: (companyId: number | null | undefined, aId: number | null | undefined, bId: number | null | undefined) =>
		['genetics', companyId, 'kinship', aId, bId] as const,
	matingSimulation: (companyId: number | null | undefined, params: MatingSimulationParams) =>
		[
			'genetics',
			companyId,
			'mating-simulation',
			[...params.bull_ids].sort((x, y) => x - y),
			params.batch_id ?? null,
			params.female_ids ? [...params.female_ids].sort((x, y) => x - y) : null,
		] as const,
	inbreedingList: (companyId: number | null | undefined, params: InbreedingListParams) =>
		['genetics', companyId, 'inbreeding-list', params] as const,
};

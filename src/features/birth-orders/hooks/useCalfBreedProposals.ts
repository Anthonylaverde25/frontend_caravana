import { keepPreviousData, useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import type { CalfBreedProposal } from '@/core/breeds/domain/entities/Breed';

export interface CalfBreedProposalRow {
	mother_id: number;
	father_id: number | null;
}

/**
 * The breed each calf gets from its parents, asked for every row at once and again when a sire
 * changes: the mother's possible sires when none is chosen. By the mother's caravan id.
 */
export function useCalfBreedProposals(rows: CalfBreedProposalRow[]) {
	const { activeCompanyId } = useCompany();
	const key = rows.map((r) => `${r.mother_id}:${r.father_id ?? ''}`).join(',');

	return useQuery({
		queryKey: ['calf-breed-proposals', activeCompanyId, key],
		queryFn: async (): Promise<Record<number, CalfBreedProposal>> => {
			const { data } = await axiosInstance.post<{ data: CalfBreedProposal[] }>('/births/breed-proposals', { rows });

			return Object.fromEntries(data.data.map((proposal) => [proposal.mother_id, proposal]));
		},
		enabled: Boolean(activeCompanyId) && rows.length > 0,
		placeholderData: keepPreviousData,
		staleTime: 60_000
	});
}

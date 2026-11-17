import { keepPreviousData, useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import type { AiChannelCode, AiClientWrite, AiClientWriteFilters, AiClientWritePage } from '../types';

interface AiClientWritesResponse {
	data: AiClientWrite[];
	meta: {
		total: number;
		page: number;
		per_page: number;
		last_page: number;
		channel_counts: Record<AiChannelCode, number>;
	};
}

/** What the AI channels recorded in the active company, newest first, one page at a time. */
export function useAiClientWrites(filters: AiClientWriteFilters) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: ['ai-client-writes', activeCompanyId, filters],
		queryFn: async (): Promise<AiClientWritePage> => {
			const params = Object.fromEntries(
				Object.entries(filters).filter(([, value]) => value !== undefined && value !== '')
			);
			const { data, meta } = (await axiosInstance.get<AiClientWritesResponse>('/ai-activity', { params })).data;

			return {
				items: data,
				total: meta.total,
				page: meta.page,
				lastPage: meta.last_page,
				channelCounts: meta.channel_counts
			};
		},
		enabled: Boolean(activeCompanyId),
		placeholderData: keepPreviousData
	});
}

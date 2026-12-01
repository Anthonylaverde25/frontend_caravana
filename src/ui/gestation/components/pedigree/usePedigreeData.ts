import type { InbreedingListParams, InbreedingListSummary, InbreedingRisk } from '@/core/genetics';
import { useInbreedingList } from '@/features/genetics/hooks';

export type PedigreeFilterRisk = InbreedingRisk | 'ALL';

export interface UsePedigreeDataOptions {
	search?: string;
	risk?: PedigreeFilterRisk;
	inHerdOnly?: boolean;
	page?: number;
	perPage?: number;
}

export type PedigreeMetrics = InbreedingListSummary;

const EMPTY_SUMMARY: InbreedingListSummary = {
	total: 0,
	with_lineage: 0,
	known_f_count: 0,
	avg_f: null,
	alert_count: 0,
	by_risk: {
		NONE: 0,
		VERY_LOW: 0,
		MODERATE: 0,
		HIGH: 0,
		CRITICAL: 0,
		UNKNOWN: 0,
		PENDING_PATERNITY: 0,
	},
};

export function usePedigreeData(options: UsePedigreeDataOptions = {}) {
	const {
		search = '',
		risk = 'ALL',
		inHerdOnly = true,
		page = 0,
		perPage = 15,
	} = options;

	const params: InbreedingListParams = {
		search: search.trim() || undefined,
		risk: risk === 'ALL' ? undefined : risk,
		in_herd_only: inHerdOnly ? 1 : 0,
		page: page + 1,
		per_page: perPage,
	};

	const query = useInbreedingList(params);

	return {
		items: query.data?.data ?? [],
		summary: query.data?.summary ?? EMPTY_SUMMARY,
		meta: query.data?.meta ?? { current_page: 1, last_page: 1, per_page: perPage, total: 0 },
		isLoading: query.isLoading,
		isFetching: query.isFetching,
	};
}

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';

export type PostpartumRestStatus = 'FIT_DURING' | 'NOT_FIT_IN_SERVICE';

/** A female that would enter the service without the rest recommended after her last calving. */
export interface PostpartumRestFemale {
	caravan_id: number;
	identification: string;
	status: PostpartumRestStatus;
	last_calving_date: string;
	fit_from: string;
	days_since_calving: number;
	/** Days of service left once she is fit; null when the service has no end. */
	useful_days: number | null;
}

interface PostpartumRestParams {
	enabled: boolean;
	batchIds: number[];
	method: 'NATURAL' | 'AI';
	startDate: string;
	endDate: string | null;
}

const NOBODY: ReadonlyMap<number, PostpartumRestFemale> = new Map();

/**
 * The females of the batches about to enter a service that have not rested enough after calving,
 * keyed by caravan. It reads again when the batches, the method or the dates change.
 */
export function usePostpartumRest({ enabled, batchIds, method, startDate, endDate }: PostpartumRestParams) {
	const ids = useMemo(() => [...new Set(batchIds)].sort((a, b) => a - b), [batchIds]);
	const until = method === 'AI' ? null : endDate || null;

	const query = useQuery({
		queryKey: ['service-orders', 'postpartum-rest', ids, method, startDate, until],
		// While a date is being typed the end can fall before the start: nothing to ask yet.
		enabled: enabled && ids.length > 0 && !!startDate && (until === null || until >= startDate),
		queryFn: async () => {
			const response = await axiosInstance.get('/service-orders/postpartum-rest', {
				params: { batch_ids: ids, service_method: method, start_date: startDate, end_date: until ?? undefined }
			});
			return response.data as { rest_days: number; females: PostpartumRestFemale[] };
		}
	});

	const byFemale = useMemo<ReadonlyMap<number, PostpartumRestFemale>>(
		() => (query.data ? new Map(query.data.females.map((f) => [f.caravan_id, f])) : NOBODY),
		[query.data]
	);

	return { byFemale, restDays: query.data?.rest_days ?? 45 };
}

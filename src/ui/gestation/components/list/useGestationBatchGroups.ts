import { useMemo, useState } from 'react';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { searchableTag } from '@/core/caravans/domain/services/animalLabel';
import { UNASSIGNED_BATCH } from '@/ui/herd/utils/herdFormat';
import { isCalvingOverdue } from '../monitoring/ReproductiveAlertsCell';
import { getDaysLeft, getRiskDetails, type GestationBatchGroup, type GestationListFilters } from './gestationListUtils';

const INITIAL_FILTERS: GestationListFilters = {
	search: '',
	stage: 'ALL',
	risk: 'ALL',
	alertFilter: 'ALL'
};

/** The pregnant females grouped by batch, and the filters both views of the listing share. */
export function useGestationBatchGroups(caravans: Caravan[], ownBatches: Batch[]) {
	const [filters, setFilters] = useState<GestationListFilters>(INITIAL_FILTERS);

	const allBatchGroups = useMemo<GestationBatchGroup[]>(() => {
		const batchLookup = new Map(ownBatches.map((b) => [b.id, b]));
		const groupsMap = new Map<string, GestationBatchGroup>();

		for (const caravan of caravans) {
			if (!caravan.active_gestation) continue;

			const hasBatch = caravan.batch_id !== null && caravan.batch_id > 0;
			const key = hasBatch ? `batch-${caravan.batch_id}` : UNASSIGNED_BATCH;

			if (!groupsMap.has(key)) {
				const matchedBatch = hasBatch && caravan.batch_id ? (batchLookup.get(caravan.batch_id) ?? null) : null;
				groupsMap.set(key, {
					id: hasBatch && caravan.batch_id ? caravan.batch_id : UNASSIGNED_BATCH,
					name: matchedBatch?.name ?? caravan.batch_name ?? 'Sin lote asignado',
					isUnassigned: !hasBatch,
					batch: matchedBatch,
					caravans: []
				});
			}

			groupsMap.get(key)!.caravans.push(caravan);
		}

		const assigned: GestationBatchGroup[] = [];
		let unassigned: GestationBatchGroup | null = null;
		groupsMap.forEach((group) => {
			if (group.isUnassigned) unassigned = group;
			else assigned.push(group);
		});

		return unassigned ? [...assigned, unassigned] : assigned;
	}, [caravans, ownBatches]);

	const activeFiltersCount = useMemo(
		() =>
			(filters.search.trim().length > 0 ? 1 : 0) +
			(filters.stage !== 'ALL' ? 1 : 0) +
			(filters.risk !== 'ALL' ? 1 : 0) +
			(filters.alertFilter !== 'ALL' ? 1 : 0),
		[filters]
	);

	const filteredGroups = useMemo<GestationBatchGroup[]>(() => {
		const query = filters.search.trim().toLowerCase();

		return allBatchGroups
			.map((group) => {
				const batchNameMatches = query.length > 0 && group.name.toLowerCase().includes(query);
				const matchingCaravans = group.caravans.filter((caravan) => {
					if (query.length > 0 && !batchNameMatches) {
						const idMatch = searchableTag(caravan).includes(query);
						const catMatch = (caravan.category_name ?? caravan.category ?? '')
							.toLowerCase()
							.includes(query);

						if (!idMatch && !catMatch) return false;
					}

					if (filters.stage !== 'ALL' && caravan.active_gestation?.gestation_stage !== filters.stage) {
						return false;
					}

					const daysLeft = getDaysLeft(caravan.active_gestation?.estimated_due_date);

					if (
						filters.risk !== 'ALL' &&
						getRiskDetails(caravan.category_name ?? caravan.category, daysLeft).risk !== filters.risk
					) {
						return false;
					}

					if (filters.alertFilter === 'IMMINENT' && (daysLeft === null || daysLeft > 45)) return false;

					if (filters.alertFilter === 'OVERDUE' && !isCalvingOverdue(caravan)) return false;

					return true;
				});
				return { ...group, caravans: matchingCaravans };
			})
			.filter((group) => group.caravans.length > 0);
	}, [allBatchGroups, filters]);

	return {
		filters,
		setFilters,
		resetFilters: () => setFilters(INITIAL_FILTERS),
		activeFiltersCount,
		allBatchGroups,
		filteredGroups
	};
}

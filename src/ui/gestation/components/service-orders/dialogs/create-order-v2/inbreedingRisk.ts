import type { InbreedingRisk, MatingSimulationResponse } from '@/core/genetics';
import { simulateMatingsChunked } from '@/features/genetics/hooks';
import type { LotFemales } from './lotFemales';
import type { OrderSheetDetails } from './useOrderSheetDetails';
import type { SelectedBatchState, ServiceMethodType } from './types';

export interface RiskyMating {
	batchName: string;
	femaleId: number;
	femaleTag: string;
	bullId: number;
	bullTag: string;
	fx: number;
	risk: InbreedingRisk;
}

export function formatRiskSeverityLabel(risk: InbreedingRisk): string {
	if (risk === 'CRITICAL') return 'crítico';
	if (risk === 'HIGH') return 'alto';
	if (risk === 'MODERATE') return 'moderado';
	return 'bajo';
}

export const lotTargetFemaleIds = (
	lot: SelectedBatchState,
	females: LotFemales | undefined
): number[] =>
	lot.mode === 'complete'
		? (females ?? { serviceable: [] }).serviceable
				.map((female) => female.id)
				.filter((id): id is number => typeof id === 'number')
		: lot.selectedCaravanIds;

export interface OwnBullSemenContext {
	/** Maps item_id -> own bull caravan_id when semen_sire.caravan_id != null. */
	ownBullCaravanByItemId: Map<number, number>;
	plannedSemen: Record<number, number | null>;
}

interface BatchSimulationPlan {
	batchName: string;
	bullIds: number[];
	femaleIds: number[];
	/** Optional filter for AI orders where each female picks a specific bull item. */
	allowedBullByFemaleId?: Map<number, number>;
}

export function buildBatchSimulationPlans(
	type: ServiceMethodType,
	lots: SelectedBatchState[],
	details: OrderSheetDetails,
	femalesByBatch: Map<number, LotFemales>,
	ownBullCaravanByItemId: Map<number, number>
): BatchSimulationPlan[] {
	const plans: BatchSimulationPlan[] = [];

	for (const lot of lots) {
		const femaleIds = lotTargetFemaleIds(lot, femalesByBatch.get(lot.batchId));
		if (femaleIds.length === 0) continue;

		if (type === 'AI') {
			const allowedBullByFemaleId = new Map<number, number>();
			const bullSet = new Set<number>();
			const aiFemaleIds: number[] = [];

			for (const fId of femaleIds) {
				const itemId = details.plannedSemen[fId];
				if (!itemId) continue;
				const ownBullId = ownBullCaravanByItemId.get(itemId);
				if (!ownBullId) continue;
				allowedBullByFemaleId.set(fId, ownBullId);
				bullSet.add(ownBullId);
				aiFemaleIds.push(fId);
			}

			if (bullSet.size > 0 && aiFemaleIds.length > 0) {
				plans.push({
					batchName: lot.batchName,
					bullIds: Array.from(bullSet),
					femaleIds: aiFemaleIds,
					allowedBullByFemaleId,
				});
			}
		} else {
			const bullIds = details.bullsByBatch[lot.batchId] ?? [];
			if (bullIds.length > 0) {
				plans.push({ batchName: lot.batchName, bullIds, femaleIds });
			}
		}
	}

	return plans;
}

/**
 * Evaluates all planned batch crossings via `GET /api/genetics/mating-simulation`,
 * returning the worst risky mating per female sorted descending by projected Fx.
 */
export async function fetchOrderRiskyMatings(plans: BatchSimulationPlan[]): Promise<RiskyMating[]> {
	if (plans.length === 0) return [];

	const responses = await Promise.all(
		plans.map(async (plan) => ({
			plan,
			sim: await simulateMatingsChunked({
				bull_ids: plan.bullIds,
				female_ids: plan.femaleIds,
			}),
		}))
	);

	const results: RiskyMating[] = [];

	for (const { plan, sim } of responses) {
		const riskyByFemale = extractWorstRiskyPerFemale(sim, plan.batchName, plan.allowedBullByFemaleId);
		results.push(...riskyByFemale);
	}

	return results.sort((a, b) => b.fx - a.fx);
}

export function extractWorstRiskyPerFemale(
	sim: MatingSimulationResponse,
	batchName: string,
	allowedBullByFemaleId?: Map<number, number>
): RiskyMating[] {
	const worstMap = new Map<number, RiskyMating>();

	for (const pair of sim.risky_pairs) {
		if (pair.f === null) continue;
		if (allowedBullByFemaleId && allowedBullByFemaleId.get(pair.female_id) !== pair.bull_id) {
			continue;
		}
		const current = worstMap.get(pair.female_id);
		if (!current || pair.f > current.fx) {
			worstMap.set(pair.female_id, {
				batchName,
				femaleId: pair.female_id,
				femaleTag: pair.female_label,
				bullId: pair.bull_id,
				bullTag: pair.bull_label,
				fx: pair.f,
				risk: pair.risk,
			});
		}
	}

	return Array.from(worstMap.values()).sort((a, b) => b.fx - a.fx);
}

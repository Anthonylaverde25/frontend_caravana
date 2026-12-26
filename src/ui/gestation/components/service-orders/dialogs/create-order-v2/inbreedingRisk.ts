import {
	type BatchSimulationPlan,
	extractWorstRiskyPerFemale,
	type RiskyMating
} from '@/core/service-orders/domain/rules/orderMatings';
import { simulateMatingsChunked } from '@/features/genetics/hooks';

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

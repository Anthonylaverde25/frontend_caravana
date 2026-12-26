import type { InbreedingRisk, MatingSimulationResponse } from '@/core/genetics/domain/entities/Genetics';
import type { LotFemales, OrderSheet, SelectedBatchState, ServiceMethodType } from '../entities/OrderSheet';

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

export const lotTargetFemaleIds = (lot: SelectedBatchState, females: LotFemales | undefined): number[] =>
	lot.mode === 'complete'
		? (females ?? { serviceable: [] }).serviceable
				.map((female) => female.id)
				.filter((id): id is number => typeof id === 'number')
		: lot.selectedCaravanIds;

/** The crosses of a batch to simulate. */
export interface BatchSimulationPlan {
	batchName: string;
	bullIds: number[];
	femaleIds: number[];
	/** Optional filter for AI orders where each female picks a specific bull item. */
	allowedBullByFemaleId?: Map<number, number>;
}

export function buildBatchSimulationPlans(
	type: ServiceMethodType,
	lots: SelectedBatchState[],
	details: OrderSheet,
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
					allowedBullByFemaleId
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
				risk: pair.risk
			});
		}
	}

	return Array.from(worstMap.values()).sort((a, b) => b.fx - a.fx);
}

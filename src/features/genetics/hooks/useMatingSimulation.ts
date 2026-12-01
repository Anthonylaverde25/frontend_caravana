import { useQuery } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import {
	ApiGeneticsRepository,
	type BullBatteryPair,
	type MatingMatrixRow,
	type MatingRiskyPair,
	type MatingSimulationParams,
	type MatingSimulationResponse,
	type MatingSimulationSummary,
	type SimulationBull,
	SimulateMatingsUseCase,
} from '@/core/genetics';
import { geneticsKeys } from './geneticsKeys';

const repository = new ApiGeneticsRepository();
const useCase = new SimulateMatingsUseCase(repository);

const MAX_BULLS_PER_REQUEST = 10;
const MAX_FEMALES_PER_REQUEST = 500;

function chunkArray<T>(items: T[], size: number): T[][] {
	const chunks: T[][] = [];
	for (let i = 0; i < items.length; i += size) {
		chunks.push(items.slice(i, i + size));
	}
	return chunks;
}

/**
 * Executes mating-simulation against `/api/genetics/mating-simulation`, transparently chunking
 * when a herd has > 10 candidate bulls or > 500 females so endpoint limits are never exceeded.
 */
export async function simulateMatingsChunked(params: MatingSimulationParams): Promise<MatingSimulationResponse> {
	const bullIds = Array.from(new Set(params.bull_ids)).filter((id) => id > 0);
	const femaleIds = params.female_ids ? Array.from(new Set(params.female_ids)).filter((id) => id > 0) : undefined;

	if (
		bullIds.length <= MAX_BULLS_PER_REQUEST &&
		(params.batch_id !== undefined || (femaleIds && femaleIds.length <= MAX_FEMALES_PER_REQUEST))
	) {
		return useCase.execute({ ...params, bull_ids: bullIds, female_ids: femaleIds });
	}

	const bullChunks = chunkArray(bullIds, MAX_BULLS_PER_REQUEST);
	const femaleChunks = femaleIds ? chunkArray(femaleIds, MAX_FEMALES_PER_REQUEST) : [undefined];

	const requests: Promise<MatingSimulationResponse>[] = [];
	for (const bChunk of bullChunks) {
		for (const fChunk of femaleChunks) {
			requests.push(
				useCase.execute({
					bull_ids: bChunk,
					batch_id: fChunk ? undefined : params.batch_id,
					female_ids: fChunk,
				})
			);
		}
	}

	const responses = await Promise.all(requests);

	const bullsMap = new Map<number, SimulationBull>();
	const matrixMap = new Map<number, MatingMatrixRow>();
	const riskyPairs: MatingRiskyPair[] = [];
	const batteryMap = new Map<string, BullBatteryPair>();
	const summary: MatingSimulationSummary = {
		pairs: 0,
		critical: 0,
		high: 0,
		moderate: 0,
		very_low: 0,
		none: 0,
		unknown: 0,
	};

	for (const res of responses) {
		for (const b of res.bulls) {
			bullsMap.set(b.id, b);
		}
		for (const row of res.matrix) {
			const existing = matrixMap.get(row.female_id);
			if (!existing) {
				matrixMap.set(row.female_id, {
					...row,
					by_bull: { ...row.by_bull },
				});
			} else {
				Object.assign(existing.by_bull, row.by_bull);
				if (existing.best_bull_id === null && row.best_bull_id !== null) {
					existing.best_bull_id = row.best_bull_id;
				}
			}
		}
		riskyPairs.push(...res.risky_pairs);
		for (const pair of res.bull_battery) {
			const key = `${Math.min(pair.bull_a_id, pair.bull_b_id)}-${Math.max(pair.bull_a_id, pair.bull_b_id)}`;
			batteryMap.set(key, pair);
		}
		summary.pairs += res.summary.pairs;
		summary.critical += res.summary.critical;
		summary.high += res.summary.high;
		summary.moderate += res.summary.moderate;
		summary.very_low += res.summary.very_low;
		summary.none += res.summary.none;
		summary.unknown += res.summary.unknown;
	}

	riskyPairs.sort((a, b) => (b.f ?? -1) - (a.f ?? -1));

	return {
		bulls: Array.from(bullsMap.values()),
		matrix: Array.from(matrixMap.values()),
		risky_pairs: riskyPairs,
		bull_battery: Array.from(batteryMap.values()),
		summary,
	};
}

export function useMatingSimulation(
	params: MatingSimulationParams | null,
	enabled = true
) {
	const { activeCompanyId } = useCompany();
	const bullIds = params?.bull_ids ?? [];
	const hasTargets =
		params?.batch_id !== undefined ||
		(params?.female_ids !== undefined && params.female_ids.length > 0);
	const isReady = Boolean(activeCompanyId) && bullIds.length > 0 && hasTargets && enabled;

	const normalizedParams: MatingSimulationParams = params ?? { bull_ids: [] };

	return useQuery({
		queryKey: geneticsKeys.matingSimulation(activeCompanyId, normalizedParams),
		queryFn: () => simulateMatingsChunked(normalizedParams),
		enabled: isReady,
		staleTime: 1000 * 60 * 2,
	});
}

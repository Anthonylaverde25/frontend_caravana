/* eslint-disable @typescript-eslint/no-explicit-any */
import axiosInstance from '@/utils/axios';
import { Paddock, PaddockDraft } from '../../domain/entities/Paddock';
import { BatchPaddockStay } from '../../domain/entities/BatchPaddockStay';
import { PaddockMove, PaddockMovementForecast } from '../../domain/entities/PaddockMove';
import { OccupancyOverview } from '../../domain/entities/PaddockOccupancy';
import { IPaddockRepository, MoveJoinAnswers, MovePlaceDecision, PaddockMoveSource } from '../../domain/repositories/IPaddockRepository';
import { PaddockMapper } from '../mappers/PaddockMapper';

export class ApiPaddockRepository implements IPaddockRepository {
	async list(onlyActive: boolean): Promise<Paddock[]> {
		const response = await axiosInstance.get<any[]>('/paddocks', { params: onlyActive ? { active: 1 } : {} });
		return response.data.map(PaddockMapper.paddock);
	}

	async create(draft: PaddockDraft): Promise<Paddock> {
		const response = await axiosInstance.post<any>('/paddocks', PaddockMapper.draft(draft));
		return PaddockMapper.paddock(response.data);
	}

	async update(id: number, draft: PaddockDraft): Promise<Paddock> {
		const response = await axiosInstance.patch<any>(`/paddocks/${id}`, PaddockMapper.draft(draft));
		return PaddockMapper.paddock(response.data);
	}

	async setActive(id: number, active: boolean): Promise<Paddock> {
		const response = await axiosInstance.patch<any>(`/paddocks/${id}/active`, { is_active: active });
		return PaddockMapper.paddock(response.data);
	}

	async occupancy(): Promise<OccupancyOverview> {
		const response = await axiosInstance.get<any>('/paddocks/occupancy');
		return PaddockMapper.occupancy(response.data);
	}

	async batchHistory(batchId: number): Promise<BatchPaddockStay[]> {
		const response = await axiosInstance.get<any[]>(`/batches/${batchId}/paddock-history`);
		return response.data.map(PaddockMapper.stay);
	}

	async paddockHistory(paddockId: number): Promise<BatchPaddockStay[]> {
		const response = await axiosInstance.get<any[]>(`/paddocks/${paddockId}/history`);
		return response.data.map(PaddockMapper.stay);
	}

	async previewMove(batchId: number, paddockId: number | null, date: string): Promise<PaddockMove> {
		const response = await axiosInstance.post<any>(`/batches/${batchId}/paddock-move/preview`, { paddock_id: paddockId, date });
		return PaddockMapper.move(response.data);
	}

	async move(
		batchId: number,
		paddockId: number | null,
		date: string,
		source: PaddockMoveSource,
		bullsStay?: boolean,
		placeDecisions?: MovePlaceDecision[],
		join?: MoveJoinAnswers
	): Promise<PaddockMove> {
		const response = await axiosInstance.post<any>(`/batches/${batchId}/paddock-move`, {
			paddock_id: paddockId,
			date,
			source,
			...(bullsStay === undefined ? {} : { bulls_stay: bullsStay }),
			...(placeDecisions === undefined ? {} : { place_decisions: placeDecisions }),
			...joinPayload(join)
		});
		return PaddockMapper.move(response.data);
	}

	async previewRotation(fromPaddockId: number, toPaddockId: number, batchIds: number[], date: string): Promise<PaddockMove[]> {
		const response = await axiosInstance.post<any>(`/paddocks/${fromPaddockId}/rotate/preview`, { to_paddock_id: toPaddockId, batch_ids: batchIds, date });
		return (response.data.moves ?? []).map(PaddockMapper.move);
	}

	async rotate(
		fromPaddockId: number,
		toPaddockId: number,
		batchIds: number[],
		date: string,
		bullsStay?: boolean,
		placeDecisions?: MovePlaceDecision[],
		join?: MoveJoinAnswers
	): Promise<PaddockMove[]> {
		const response = await axiosInstance.post<any>(`/paddocks/${fromPaddockId}/rotate`, {
			to_paddock_id: toPaddockId,
			batch_ids: batchIds,
			date,
			...(bullsStay === undefined ? {} : { bulls_stay: bullsStay }),
			...(placeDecisions === undefined ? {} : { place_decisions: placeDecisions }),
			...joinPayload(join)
		});
		return (response.data.moves ?? []).map(PaddockMapper.move);
	}

	async previewBring(paddockId: number, batchIds: number[], date: string): Promise<PaddockMove[]> {
		const response = await axiosInstance.post<any>(`/paddocks/${paddockId}/bring/preview`, { batch_ids: batchIds, date });
		return (response.data.moves ?? []).map(PaddockMapper.move);
	}

	async bring(
		paddockId: number,
		batchIds: number[],
		date: string,
		placeDecisions: MovePlaceDecision[],
		bullsStay?: boolean,
		join?: MoveJoinAnswers
	): Promise<PaddockMove[]> {
		const response = await axiosInstance.post<any>(`/paddocks/${paddockId}/bring`, {
			batch_ids: batchIds,
			date,
			place_decisions: placeDecisions,
			...(bullsStay === undefined ? {} : { bulls_stay: bullsStay }),
			...joinPayload(join)
		});
		return (response.data.moves ?? []).map(PaddockMapper.move);
	}

	async movementForecast(caravanIds: number[], destinationBatchIds: number[]): Promise<PaddockMovementForecast> {
		const response = await axiosInstance.post<any>('/paddocks/movement-forecast', { caravan_ids: caravanIds, destination_batch_ids: destinationBatchIds });
		return PaddockMapper.forecast(response.data);
	}
}

/** The juntada answers as the API takes them; nothing when they were not asked. */
export function joinPayload(join?: MoveJoinAnswers): Record<string, unknown> {
	return {
		...(join?.joinOrderId ? { join_order_id: join.joinOrderId } : {}),
		...(join?.bullIdsGoing ? { bull_ids_going: join.bullIdsGoing } : {}),
		...(typeof join?.sameDayTogether === 'boolean' ? { same_day_together: join.sameDayTogether } : {})
	};
}

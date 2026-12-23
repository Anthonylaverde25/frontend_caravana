import type { PaddockWaterTableDraft, PaddockWaterTableReading } from '../../domain/entities/PaddockWaterTable';

export interface RawPaddockWaterTableReading {
	id: number;
	paddock_id: number;
	measured_on: string;
	depth_m: string;
	rise_cm: number | null;
	previous_measured_on: string | null;
	notes: string | null;
}

export const PaddockWaterTableMapper = {
	reading: (raw: RawPaddockWaterTableReading): PaddockWaterTableReading => ({
		id: raw.id,
		paddockId: raw.paddock_id,
		measuredOn: raw.measured_on,
		depthM: raw.depth_m,
		riseCm: raw.rise_cm,
		previousMeasuredOn: raw.previous_measured_on,
		notes: raw.notes
	}),

	draft: (draft: PaddockWaterTableDraft) => ({
		measured_on: draft.measuredOn,
		depth_m: draft.depthM,
		notes: draft.notes
	})
};

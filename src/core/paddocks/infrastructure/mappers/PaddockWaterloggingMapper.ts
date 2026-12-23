import type {
	PaddockWaterlogging,
	PaddockWaterloggingDraft,
	PaddockWaterloggingTendency,
	WaterloggingExtent
} from '../../domain/entities/PaddockWaterlogging';

export interface RawPaddockWaterlogging {
	id: number;
	paddock_id: number;
	extent: WaterloggingExtent;
	started_on: string;
	ended_on: string | null;
	is_current: boolean;
	days: number;
	area_ha: string | null;
	notes: string | null;
}

export interface RawPaddockWaterloggingTendency {
	times: number;
	first_on: string | null;
	average_days: number | null;
	has_lowland: boolean;
	lowland_percent: number | null;
}

export const PaddockWaterloggingMapper = {
	waterlogging: (raw: RawPaddockWaterlogging): PaddockWaterlogging => ({
		id: raw.id,
		paddockId: raw.paddock_id,
		extent: raw.extent,
		startedOn: raw.started_on,
		endedOn: raw.ended_on,
		isCurrent: raw.is_current,
		days: raw.days,
		areaHa: raw.area_ha,
		notes: raw.notes
	}),

	tendency: (raw: RawPaddockWaterloggingTendency): PaddockWaterloggingTendency => ({
		times: raw.times,
		firstOn: raw.first_on,
		averageDays: raw.average_days,
		hasLowland: raw.has_lowland,
		lowlandPercent: raw.lowland_percent
	}),

	draft: (draft: PaddockWaterloggingDraft) => ({
		extent: draft.extent,
		started_on: draft.startedOn,
		ended_on: draft.endedOn,
		area_ha: draft.areaHa,
		notes: draft.notes
	})
};

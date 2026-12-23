import type {
	PaddockWaterTableSalinities,
	PaddockWaterTableSalinity,
	PaddockWaterTableSalinityDraft,
	WaterTableSalinityLevel,
	WaterTableSalinityReference
} from '../../domain/entities/PaddockWaterTableSalinity';

export interface RawPaddockWaterTableSalinity {
	id: number;
	paddock_id: number;
	sampled_on: string;
	salinity_ds_m: string;
	level: WaterTableSalinityLevel;
	level_label: string;
	notes: string | null;
}

export interface RawPaddockWaterTableSalinities {
	reference: WaterTableSalinityReference;
	samples: RawPaddockWaterTableSalinity[];
}

const sample = (raw: RawPaddockWaterTableSalinity): PaddockWaterTableSalinity => ({
	id: raw.id,
	paddockId: raw.paddock_id,
	sampledOn: raw.sampled_on,
	salinityDsM: raw.salinity_ds_m,
	level: raw.level,
	levelLabel: raw.level_label,
	notes: raw.notes
});

export const PaddockWaterTableSalinityMapper = {
	sample,

	history: (raw: RawPaddockWaterTableSalinities): PaddockWaterTableSalinities => ({
		reference: raw.reference,
		samples: raw.samples.map(sample)
	}),

	draft: (draft: PaddockWaterTableSalinityDraft) => ({
		sampled_on: draft.sampledOn,
		salinity_ds_m: draft.salinityDsM,
		notes: draft.notes
	})
};

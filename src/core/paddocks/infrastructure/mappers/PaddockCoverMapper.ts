import type { ForageLifeCycle } from '@/core/forages/domain/entities/Forage';
import type {
	CoverForageDraft,
	PaddockCover,
	PaddockCoverDraft,
	PaddockLandUse
} from '../../domain/entities/PaddockCover';

export interface RawPaddockCover {
	id: number;
	paddock_id: number;
	land_use: PaddockLandUse;
	land_use_label: string;
	started_on: string | null;
	ended_on: string | null;
	is_current: boolean;
	life_cycle_label: string | null;
	notes: string | null;
	forages: { forage_id: number; name: string; life_cycle: ForageLifeCycle; sown_on: string | null }[];
}

const forages = (drafts: CoverForageDraft[]) => drafts.map((f) => ({ forage_id: f.forageId, sown_on: f.sownOn }));

export const PaddockCoverMapper = {
	forages,

	cover: (raw: RawPaddockCover): PaddockCover => ({
		id: raw.id,
		paddockId: raw.paddock_id,
		landUse: raw.land_use,
		landUseLabel: raw.land_use_label,
		startedOn: raw.started_on,
		endedOn: raw.ended_on,
		isCurrent: raw.is_current,
		lifeCycleLabel: raw.life_cycle_label,
		notes: raw.notes,
		forages: raw.forages.map((f) => ({
			forageId: f.forage_id,
			name: f.name,
			lifeCycle: f.life_cycle,
			sownOn: f.sown_on
		}))
	}),

	draft: (draft: PaddockCoverDraft) => ({
		land_use: draft.landUse,
		started_on: draft.startedOn,
		ended_on: draft.endedOn,
		notes: draft.notes.trim() || null,
		forages: forages(draft.forages)
	})
};

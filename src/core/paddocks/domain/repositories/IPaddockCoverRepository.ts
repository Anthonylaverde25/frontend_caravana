import type { CoverForageDraft, PaddockCover, PaddockCoverDraft } from '../entities/PaddockCover';

export interface IPaddockCoverRepository {
	/** Newest first. */
	history(paddockId: number): Promise<PaddockCover[]>;
	/** The current use, if any, ends the day the new one starts. */
	register(paddockId: number, draft: PaddockCoverDraft): Promise<PaddockCover>;
	/** Leaves the current use with exactly these plants, without closing it. */
	correctForages(paddockId: number, coverId: number, forages: CoverForageDraft[]): Promise<PaddockCover>;
	/** Taking out the current one brings back the use it closed. */
	remove(paddockId: number, coverId: number): Promise<void>;
}

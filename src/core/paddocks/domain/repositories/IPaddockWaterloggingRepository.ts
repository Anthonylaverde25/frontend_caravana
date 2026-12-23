import type { PaddockWaterlogging, PaddockWaterloggingDraft } from '../entities/PaddockWaterlogging';

export interface IPaddockWaterloggingRepository {
	/** Newest first. */
	history(paddockId: number): Promise<PaddockWaterlogging[]>;
	/** Records a new one, or corrects the one with that id. */
	save(paddockId: number, id: number | null, draft: PaddockWaterloggingDraft): Promise<PaddockWaterlogging>;
	remove(paddockId: number, id: number): Promise<void>;
}

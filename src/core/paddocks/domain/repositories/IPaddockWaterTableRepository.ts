import type { PaddockWaterTableDraft, PaddockWaterTableReading } from '../entities/PaddockWaterTable';

export interface IPaddockWaterTableRepository {
	/** Newest first. */
	history(paddockId: number): Promise<PaddockWaterTableReading[]>;
	/** Records a new one, or corrects the one with that id. */
	save(paddockId: number, id: number | null, draft: PaddockWaterTableDraft): Promise<PaddockWaterTableReading>;
	remove(paddockId: number, id: number): Promise<void>;
}

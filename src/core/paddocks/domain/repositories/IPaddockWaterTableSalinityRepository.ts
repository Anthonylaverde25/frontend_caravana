import type {
	PaddockWaterTableSalinities,
	PaddockWaterTableSalinity,
	PaddockWaterTableSalinityDraft
} from '../entities/PaddockWaterTableSalinity';

export interface IPaddockWaterTableSalinityRepository {
	history(paddockId: number): Promise<PaddockWaterTableSalinities>;
	/** Records a new one, or corrects the one with that id. */
	save(
		paddockId: number,
		id: number | null,
		draft: PaddockWaterTableSalinityDraft
	): Promise<PaddockWaterTableSalinity>;
	remove(paddockId: number, id: number): Promise<void>;
}

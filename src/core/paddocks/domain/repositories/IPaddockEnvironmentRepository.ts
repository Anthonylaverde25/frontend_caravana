import type { PaddockEnvironment, PaddockEnvironmentDraft } from '../entities/PaddockEnvironment';

export interface IPaddockEnvironmentRepository {
	/** The list replaces the one the paddock had; an empty one clears it. */
	save(paddockId: number, environments: PaddockEnvironmentDraft[]): Promise<PaddockEnvironment[]>;
}

import { isTagged } from './animalLabel';

/** What is needed to know whether an animal is a calf at foot still without its tag. */
export interface CalfAtFoot {
	id: number;
	identification?: string | null;
	batch_id?: number | null;
	lineage?: { mother_id?: number | null; is_nursing?: boolean | null } | null;
}

/**
 * The mother a calf without tag moves with, or null. It is told only by its mother, so a transfer
 * takes it along with her and never on its own; once tagged it is moved like any other animal.
 */
export function travelsWith(animal: CalfAtFoot, herd: CalfAtFoot[]): number | null {
	if (isTagged(animal) || !animal.lineage?.is_nursing || animal.lineage.mother_id == null) return null;

	const mother = herd.find((other) => other.id === animal.lineage?.mother_id);

	return mother && mother.batch_id === animal.batch_id ? mother.id : null;
}

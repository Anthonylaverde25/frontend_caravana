import type { BirthOrderAnimalStatus } from '../entities/BirthOrder';

/** Still waiting for the calving: the reprinted sheet lists these. */
export const isOpenBirthLine = (status: BirthOrderAnimalStatus): boolean =>
	status === 'PENDING' || status === 'OVERDUE';

/** Already registered: a reloaded sheet skips these. */
export const isResolvedBirthLine = (status: BirthOrderAnimalStatus): boolean =>
	status === 'BORN' || status === 'BORN_DIED' || status === 'LOST';

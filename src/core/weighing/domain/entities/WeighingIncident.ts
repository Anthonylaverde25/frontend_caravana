/** What the operator may declare about a weighing that could not be done. */
export type WeighingIncidentType = 'SCALE_BROKEN' | 'NO_SCALE' | 'ANIMAL_NOT_WEIGHABLE' | 'OTHER';

export interface WeighingIncidentDeclaration {
	type: WeighingIncidentType;
	detail: string | null;
}

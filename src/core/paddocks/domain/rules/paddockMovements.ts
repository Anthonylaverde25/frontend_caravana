import type { BatchPaddockStay } from '../entities/BatchPaddockStay';

/** One entry or exit of a batch: a stay tells the day it came in and, once over, the day it left. */
export interface PaddockMovement {
	key: string;
	date: string;
	kind: 'Entró' | 'Salió';
	batchName: string;
	/** Where it went or why it left; only on an exit. */
	exitLabel: string | null;
	/** Days it was in; only on an exit. */
	days: number | null;
}

/** The movements of a paddock out of its stays, newest first. */
export function paddockMovements(stays: BatchPaddockStay[]): PaddockMovement[] {
	return stays
		.flatMap((stay): PaddockMovement[] => {
			const batchName = stay.batchName ?? 'un lote';
			const entry: PaddockMovement = {
				key: `${stay.id}-in`,
				date: stay.enteredOn,
				kind: 'Entró',
				batchName,
				exitLabel: null,
				days: null
			};

			return stay.leftOn
				? [
						entry,
						{
							key: `${stay.id}-out`,
							date: stay.leftOn,
							kind: 'Salió',
							batchName,
							exitLabel: stay.exitSourceLabel,
							days: stay.days
						}
					]
				: [entry];
		})
		.sort((a, b) => b.date.localeCompare(a.date));
}

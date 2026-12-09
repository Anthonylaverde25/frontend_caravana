/** A batch's stay in a paddock: from the day it entered until the day it left (null = still there). */
export interface BatchPaddockStay {
	id: number;
	batchId: number;
	batchName: string | null;
	paddockId: number;
	paddockName: string | null;
	enteredOn: string;
	leftOn: string | null;
	days: number;
	isCurrent: boolean;
	sourceLabel: string;
	exitSource: string | null;
	exitSourceLabel: string | null;
}

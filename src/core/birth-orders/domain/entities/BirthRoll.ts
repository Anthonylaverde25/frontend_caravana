import type { SireDTO } from '@/core/caravans/domain/entities/Caravan';
import type { BirthOutcome } from './BirthOrder';

/** One pregnant female of a round: who she is, when she is due and who may be the sire. */
export interface BirthRollFemale {
	caravanId: number;
	identification: string;
	categoryLabel: string | null;
	batchName: string | null;
	dueDate: string | null;
	stage: string | null;
	sires: SireDTO[];
	/** Already reported past her due date without calving (OVERDUE line): the day of the N. */
	overdueReportedAt: string | null;
	/** Registering outside her order: the open order that holds her, where her calving goes. */
	openOrderCode?: string | null;
}

/** What is declared for one female. Empty strings are "not said". */
export interface BirthRollValue {
	outcome: BirthOutcome | '';
	/** "No parió en fecha" (N): alone, an overdue alert; with an outcome, she calved late. */
	overdue: boolean;
	calfIdentification: string;
	calfSex: 'M' | 'H' | '';
	calfWeight: string;
	/** «Se pesa después»: a live calf goes with its weight or with this mark. */
	calfNotWeighed: boolean;
	calfBreedId: number | '';
	/** The coat (pelaje): one the breed admits. */
	calfColorId: number | '';
	calfTeeth: string;
	/** Empty: the gestation's confirmed sire, or "Paternidad pendiente". */
	fatherId: number | '';
	birthDate: string;
	observations: string;
}

/** What is declared so far, by the caravan id of each female. */
export type BirthRollValues = Record<number, BirthRollValue>;

export type BirthRollField = keyof BirthRollValue;

/** A problem of one row, pointing at a cell when the server said which. */
export interface BirthCellError {
	field: BirthRollField | 'mother' | null;
	message: string;
}

/** The data of a registration as a whole, next to its calvings. */
export interface RegisterBirthsHeader {
	employeeId: number | null;
	completedByEmployeeId: number | null;
	observations: string;
}

export const emptyBirthValue = (): BirthRollValue => ({
	outcome: '',
	overdue: false,
	calfIdentification: '',
	calfSex: '',
	calfWeight: '',
	calfNotWeighed: false,
	calfBreedId: '',
	calfColorId: '',
	// A newborn has no permanent teeth: 0 unless someone says otherwise.
	calfTeeth: '0',
	fatherId: '',
	birthDate: '',
	observations: ''
});

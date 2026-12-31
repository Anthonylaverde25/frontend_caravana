/** What entire males of no order do where a service is: enter it, stay without being of it, or be separated. */
export type ArrivingBullsDecision = 'JOIN' | 'EXPOSED' | 'SEPARATE';

/** The question about the entire males of one batch that end up in the paddock of a service. */
export interface ArrivingBullsQuestion {
	batchId: number;
	batchName: string;
	message: string;
	detail: string;
	/** False: none is able to enter, or no service there takes bulls that day. */
	canJoin: boolean;
	/** reason: why that one cannot enter. */
	bulls: { id: number; tag: string; reason: string | null }[];
	services: { orderId: number; label: string; females: number; reason: string | null }[];
}

export interface ArrivingBulls {
	questions: ArrivingBullsQuestion[];
	/** Request field → what it still needs. */
	missing: Record<string, string>;
	/** «Qué va a pasar» with them. */
	outcome: string[];
}

export interface ArrivingBullsAnswer {
	/** Undefined: not answered. */
	decision?: ArrivingBullsDecision;
	/** The service they enter; needed only with several in the paddock. */
	orderId?: number;
	/** The ones that enter; undefined: every one that can. */
	bullIds?: number[];
}

/** The bulls that enter the service with the answer given so far. */
export const joiningBullIds = (question: ArrivingBullsQuestion, answer?: ArrivingBullsAnswer): number[] =>
	answer?.bullIds ?? question.bulls.filter((b) => b.reason === null).map((b) => b.id);

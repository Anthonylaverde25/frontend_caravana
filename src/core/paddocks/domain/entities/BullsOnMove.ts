import type { ArrivingBullsAnswer } from './ArrivingBulls';

/** Bulls that are where the batches leave from, read by the server with the answers given so far. */
export interface BullsOnMove {
	place: string | null;
	groups: MoveBullGroup[];
	/** Batches nobody planned to serve that leave with bulls: whether their service starts. */
	starts: ServiceStartOnMove[];
	/** Orders left without bulls: whether others are coming. */
	moreBulls: { orderId: number; code: string; message: string }[];
	/** Request field → what it still needs. */
	missing: Record<string, string>;
	/** «Qué va a pasar» with the bulls and their orders. */
	outcome: string[];
}

export interface MoveBullGroup {
	/** ARRIVED: came with a batch that leaves. OWN: its service's. OTHER: another service that shares the paddock. */
	kind: 'ARRIVED' | 'OWN' | 'OTHER';
	title: string;
	/** Marked by default: only the one that came with the batch, or all when the whole service moves. */
	bulls: { id: number; tag: string; marked: boolean }[];
}

export interface ServiceStartOnMove {
	batchId: number;
	batchName: string;
	message: string;
	plan: { orderId: number; code: string; startDate: string; endDate: string | null } | null;
	canStart: boolean;
	/** Why its service cannot start now. */
	reason: string | null;
	/** Proposed withdrawal of a service without a plan. */
	endDate: string | null;
	/** Cows that would not rest enough after calving: they enter only if the user accepts. */
	rest: string | null;
}

export interface ServiceStartAnswer {
	starts: boolean;
	endDate?: string;
	acceptNotRested?: boolean;
}

/** What the user says about the bulls of a move. Nothing here is assumed: undefined or null = not answered. */
export interface MoveAnswers {
	/** null: the ones marked by default; []: none goes. */
	bullIdsGoing: number[] | null;
	/** By batch id. */
	serviceStarts: Record<number, ServiceStartAnswer>;
	/** By order id: other bulls are coming. */
	moreBulls: Record<number, boolean>;
	/** Two services in the target paddock: the one a batch without bulls joins. */
	joinOrderId: number | null;
	/** A juntada split up the day it began: together (true) or a loading mistake (false). */
	sameDayTogether: boolean | null;
	/** By batch id: what its entire males of no order do where a service is. */
	arrivingBulls: Record<number, ArrivingBullsAnswer>;
}

export const NO_MOVE_ANSWERS: MoveAnswers = {
	bullIdsGoing: null,
	serviceStarts: {},
	moreBulls: {},
	joinOrderId: null,
	sameDayTogether: null,
	arrivingBulls: {}
};

/** The bulls that go with the answers given so far. */
export const goingBullIds = (bulls: BullsOnMove, answers: MoveAnswers): number[] =>
	answers.bullIdsGoing ?? bulls.groups.flatMap((g) => g.bulls.filter((b) => b.marked).map((b) => b.id));

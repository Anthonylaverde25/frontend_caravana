import { Paddock } from './Paddock';

export interface PaddockOccupant {
	id: number;
	name: string;
	typeCode: string | null;
	heads: number;
	totalKg: number | null;
	since: string;
	days: number | null;
}

/** A paddock today: its batches, or how long it rests. Load per ha only when it has a surface. */
export interface PaddockOccupancy extends Paddock {
	isOccupied: boolean;
	occupiedSince: string | null;
	daysOccupied: number | null;
	lastLeftOn: string | null;
	daysResting: number | null;
	heads: number;
	totalKg: number | null;
	headsPerHa: number | null;
	batches: PaddockOccupant[];
}

export interface OccupancyOverview {
	paddocks: PaddockOccupancy[];
	withoutPaddock: { id: number; name: string; typeCode: string | null; heads: number }[];
}

/** How deep the water table (napa) of a paddock was on one day. */
export interface PaddockWaterTableReading {
	id: number;
	paddockId: number;
	measuredOn: string;
	/** Metres from the ground down to the water, "2.35"; "0.00" is water at the surface. */
	depthM: string;
	/** Centimetres it rose since the reading before; negative when it went down, null in the first one. */
	riseCm: number | null;
	previousMeasuredOn: string | null;
	notes: string | null;
}

export interface PaddockWaterTableDraft {
	measuredOn: string;
	/** As typed: "2,35". */
	depthM: string;
	notes: string | null;
}

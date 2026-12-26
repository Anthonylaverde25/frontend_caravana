/** One animal of a single-table sheet (ING-01, TOR-01, LSER-01): each sheet fills in its own cells. */
export interface WorkTemplateScanRow {
	id?: string | number;
	caravana: string;
	confidence?: number;
	observations: string;

	// ING-01 specific fields
	category?: string;
	sex?: string;
	breed?: string;
	teeth?: string | number;
	entry_weight?: string | number;

	// TOR-01 specific fields
	ce_cm?: string | number;
	bcs?: string | number;
	libido?: string;
	aplomos?: string;
	scrape_collected?: boolean;
	scrape_tube?: string;
	serology_collected?: boolean;
	serology_tube?: string;
	physical_verdict?: string; // 'A' | 'R' | 'T'

	// LSER-01: the ID of the batch written next to the female.
	lote_id?: string;
}

/** Header of an ING-01 sheet: the troop's destination batch and where it comes from. */
export interface Ing01Metadata {
	batchName: string;
	activityName: string;
	entryDate: string;
	providerCuit: string;
	providerRenspa: string;
	guiaDte: string;
}

export interface Tor01Metadata {
	farm_name: string;
	renspa: string;
	veterinarian_name: string;
	veterinarian_license: string;
	sample_round: number;
	evaluation_date: string;
}

/**
 * LSER-01 header (Potreros 2.8): the planned order the sheet starts (resolved to its id; the code is
 * what the paper said), the day the bulls went out, the paddock and the bulls that went.
 */
export interface Lser01Metadata {
	service_order_id: number | null;
	orden: string;
	start_date: string;
	paddock_id: number | null;
	potrero: string;
	toros: string[];
	responsable: string;
	observaciones: string;
}

/** The planned order the sheet started (Potreros 2.8): the females stay in their batches. */
export interface Lser01SuccessResult {
	service_order_id: number;
	service_order_code: string;
	batch_names: string[];
	females_count: number;
	/** Non-blocking findings of a clean sheet (e.g. a female of the batch missing from it). */
	warnings: { code: string; caravana: string; message: string }[];
}

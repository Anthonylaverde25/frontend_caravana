export interface Dest01Metadata {
	/** The weaning order code as read off paper (DS-YYYYMMDD-NNNN); blank on a sheet printed blank. */
	orden_destete: string;
	lote_destete: string;
	/** The CORRAL / PASTURA box of the header, for the single weaning batch. */
	sistema_manejo: string;
	fecha_destete: string;
	tipo_destete: string;
	lote_origen: string;
	responsable: string;
	observaciones: string;
}

/**
 * A weaning batch named on the sheet, as the operator resolved it: an existing weaning batch or a
 * new one, with its management system when it is new. The first proposal comes from the name read
 * on the sheet (or from the order); `touched` stops re-proposing once the operator has chosen.
 */
export interface Dest01BatchTarget {
	/** stay: the calves are weaned where they are, no batch named or created. */
	mode: 'existing' | 'new' | 'stay';
	batchId: number | null;
	name: string;
	/** Only for a new batch: corral, pasture, or not answered yet. */
	isConfined: boolean | null;
	touched: boolean;
}

/** One weaning batch for every calf (the header names it), or a batch per calf (a column). */
export type Dest01DestinationMode = 'single' | 'per_animal';

export interface Dest01Row {
	id: string;
	/** Key of the scanned page the row comes from; `manual` for rows added on screen. */
	pageKey: string;
	caravana: string;
	caravana_madre: string;
	peso: string;
	/**
	 * 'X' when the reviewer declares the calf was not weighed. Not on the paper: a blank weight is
	 * either a weight to type or this declaration, decided on screen.
	 */
	no_pesado: string;
	observations: string;
	/** The C/S nueva cell as read: a category, a subcategory or both. Blank = no change. */
	cs_nueva: string;
	/** Per animal: the weaning batch of this calf, as written. Blank = a calf without destination. */
	lote_destino: string;
	/** Per animal: the C / P letter of the batch of this row. */
	manejo: string;
}

/** Where the calves of the sheet go, as the operator resolved it, and the order the paper fulfils. */
export interface Dest01Destinations {
	mode: Dest01DestinationMode;
	/** Single mode: the one weaning batch. */
	target: Dest01BatchTarget;
	/** Per animal: each batch name written on the rows, by its normalised key. */
	perAnimalKeys: string[];
	perAnimalTargets: Record<string, Dest01BatchTarget>;
	weaningOrderId: number | null;
}

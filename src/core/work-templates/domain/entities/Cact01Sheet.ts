import type { TransferOrderExecutionSummary } from '@/core/transfer-orders/domain/entities/TransferOrder';

export interface Cact01Metadata {
	actividad_origen: string;
	/**
	 * The destination activity, resolved against the catalogue.
	 *
	 * One per sheet, all its pages included, and the restriction every destination obeys: a
	 * batch written by hand at the chute has to belong to THIS activity. It is what the
	 * backend validates against; the text below is only what the paper said.
	 */
	actividad_destino_id: number | null;
	/** As read off the paper. Kept for the control message when it disagrees with the id. */
	actividad_destino: string;
	lote_origen: string;
	/** The destination for ALL the animals. Blank on a per-animal sheet: it has none. */
	lote_destino: string;
	/**
	 * The sheet carries a destination per animal. Then there is no sheet-wide destination: what
	 * the header says is not inherited, and a blank row cell is an animal with no destination
	 * yet, to be set in that very cell.
	 */
	destino_por_animal: boolean;
	fecha_movimiento: string;
	/** 'CORRAL' | 'PASTURA' | '' */
	sistema_manejo: string;
	total_cabezas: string;
	peso_total: string;
	responsable: string;
	observaciones: string;
	/**
	 * The transfer order code printed in the header box, as read. Blank on a sheet filled in
	 * without an order, which is still a valid sheet.
	 */
	orden_transferencia: string;
}

/**
 * One distinct destination read off the sheet, as the operator resolved it.
 *
 * `key` is the normalised name written on paper; it is what joins rows to destinations.
 * The paper only ever carries that name — the activity, the batch type and the
 * management system of a batch to be created are declared here, on screen, because a
 * sheet cannot configure a batch.
 */
export interface Cact01Destination {
	key: string;
	/** Label as first read, kept for display even after the operator picks another batch. */
	label: string;
	mode: 'existing' | 'new';
	batchId: number | null;
	name: string;
	activityId: number | null;
	batchTypeId: number | null;
	/** true = penned, false = pasture, null = not answered yet. */
	isConfined: boolean | null;
	/** Stops re-proposing a match once the operator has chosen. */
	touched: boolean;
}

export interface Cact01Row {
	id: string;
	/** Key of the scanned page the row comes from; `manual` for rows added on screen. */
	pageKey: string;
	caravana: string;
	peso_actual: string;
	/** The animal's sex as the system knows it by its tag; the sheet's is only illustrative. */
	sexo: string;
	categoria: string;
	dientes: string;
	/** Normalised destination key: the row cell when written, the header otherwise. */
	destination_key: string;
	/**
	 * The M cell: 'C' for corral, 'P' for pastura, '' when it was left blank.
	 *
	 * It describes the BATCH named in `destination_key`, not the animal. It rides on the row
	 * because that is where the paper has room for it, which is also why two rows naming the
	 * same new batch with different letters is a contradiction the operator has to settle.
	 */
	manejo: string;
	/**
	 * The C/S nueva cell: the new category or subcategory as written ("Novillito", "Reposición",
	 * "Vaquillona / Reposición"), '' for no change. Text on purpose: the backend resolves it
	 * against the catalog and reports what it cannot resolve on its own.
	 */
	cs_nueva: string;
	/**
	 * Cells the screen filled with what the system already knows of the animal. Shown as such and
	 * sent blank: the paper did not say them, so there is nothing to control. The sex is always
	 * the system's; a category the scan left blank is filled, and editing it makes it the operator's.
	 */
	systemFilled?: { sexo?: boolean; categoria?: boolean };
	observations: string;
}

interface BatchName {
	id: number;
	name: string;
}

/** What the server makes of the batch name on the sheet and the animals listed below it. */
export interface Cact01SourceResolution {
	basis: 'name_and_caravans' | 'name' | 'caravans' | 'conflict' | 'none';
	proposed: BatchName | null;
	name_match: BatchName | null;
	caravans_match: BatchName | null;
	caravans_read: number;
	caravans_found: number;
	caravans_in_match: number;
	caravans_not_found: number;
	distribution: (BatchName & { count: number })[];
	/** What the system knows of each tag found, for the cells the scan left blank. */
	animals: { identification: string; sex: string; category_label: string | null }[];
}

/** Advisory findings: shown next to what they refer to, never blocking the save. */
export interface Cact01Warning {
	code: string;
	message: string;
}

export interface Cact01DestinationResult {
	batch_id: number;
	batch_name: string;
	created: boolean;
	count: number;
	weighed_count: number | null;
	total_weight: number | null;
	average_weight: number | null;
}

export interface Cact01SuccessResult {
	source: {
		before: {
			batch_id: number;
			batch_name: string;
			count: number | null;
			average_weight: number | null;
			total_weight: number | null;
		};
		after: {
			batch_id: number;
			batch_name: string | null;
			count: number | null;
			average_weight: number | null;
			total_weight: number | null;
		};
		weighed_in_sheet: number;
	};
	destinations: Cact01DestinationResult[];
	warnings: Cact01Warning[];
	/** The order the movement fulfilled, when the sheet or the screen named one. */
	transfer_order?: TransferOrderExecutionSummary | null;
}

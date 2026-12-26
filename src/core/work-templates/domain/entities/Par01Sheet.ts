/** The header of a scanned PAR-01 sheet, as read. The round date is informative. */
export interface Par01Metadata {
	orden_paricion: string;
	lote: string;
	fecha_recorrida: string;
	responsable: string;
	observaciones: string;
	raza_modo: string;
	raza_leyenda: string;
}

/**
 * One row of the sheet as read, then supervised. `dientes` and `father_id` are not on the paper:
 * the review sets them (0 and the gestation's sire suggestion by default).
 */
export interface Par01Row {
	id: string;
	pageKey: string;
	caravana_madre: string;
	resultado: string;
	caravana_cria: string;
	sexo: string;
	peso: string;
	/** 'X' when the calf is weighed later («Se pesa después»): a live calf needs its weight or this. */
	no_pesado: string;
	raza: string;
	/** The coat (pelaje), a name of the catalog: one the breed admits. */
	pelaje: string;
	fecha_nacimiento: string;
	observations: string;
	dientes: string;
	father_id: string;
	/** 'X' when the "Fuera de orden" box is crossed: a calving the order did not list, declared. */
	fuera_de_orden: string;
}

/** A DEST-01 simulation row, shaped like what the AI returns for a real page: every cell it reads. */
export const dest01SimulatedRow = (r: Record<string, unknown>) => {
	const cell = (value: unknown, confidence = 0.95) => ({ value: value == null ? '' : String(value), confidence });

	return {
		caravana: cell(r.caravana, 0.98),
		caravana_madre: cell(r.caravana_madre),
		peso: cell(r.peso, 0.92),
		observations: cell(r.observations),
		cs_nueva: cell(r.cs_nueva),
		lote_destino: cell(r.lote_destino),
		manejo: cell(r.manejo)
	};
};

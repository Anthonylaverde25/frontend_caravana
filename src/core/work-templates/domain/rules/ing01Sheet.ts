import type { Ing01Metadata, WorkTemplateScanRow } from '../entities/TroopSheet';
import { duplicatedTags, type SheetChecks, validationOf } from './sheetChecks';

const today = () => new Date().toISOString().slice(0, 10);

/** The troop as the server enters it: the rows without a tag stay out. */
export const toIng01Payload = (metadata: Ing01Metadata, rows: WorkTemplateScanRow[]) => ({
	batch_name: metadata.batchName || 'LOTE INGRESO',
	activity: metadata.activityName || null,
	entry_date: metadata.entryDate || today(),
	provider_cuit: metadata.providerCuit || null,
	provider_renspa: metadata.providerRenspa || null,
	guia_dte: metadata.guiaDte || null,
	caravans: rows
		.filter((r) => r.caravana.trim() !== '')
		.map((r) => ({
			caravana: r.caravana.trim(),
			category: r.category ? r.category.trim() : null,
			sex: r.sex ? r.sex.trim() : null,
			breed: r.breed ? r.breed.trim() : null,
			teeth: r.teeth !== '' && r.teeth !== null ? parseInt(String(r.teeth), 10) : null,
			entry_weight: r.entry_weight !== '' && r.entry_weight !== null ? parseFloat(String(r.entry_weight)) : null,
			observations: r.observations ? r.observations.trim() : null
		}))
});

/** What blocks or warns an ING-01 load before it is sent. */
export const checkIng01 = ({ batchName }: Ing01Metadata, rows: WorkTemplateScanRow[]): SheetChecks => {
	const errors: string[] = [];
	const warnings: string[] = [];
	const tagged = rows.filter((r) => r.caravana.trim() !== '');

	if (!batchName.trim()) errors.push('Nombre de lote de destino requerido');

	if (rows.length === 0) {
		errors.push('Sin animales registrados en la planilla');
	} else {
		const untagged = rows.length - tagged.length;

		if (untagged > 0) errors.push(`${untagged} animal(es) sin caravana/TAG`);

		const duplicates = duplicatedTags(tagged.map((r) => r.caravana.trim().toUpperCase()));

		if (duplicates.length > 0) warnings.push(`Caravanas duplicadas: ${duplicates.join(', ')}`);

		const zeroWeights = rows.filter((r) => r.entry_weight !== '' && Number(r.entry_weight) <= 0).length;

		if (zeroWeights > 0) warnings.push(`${zeroWeights} animal(es) con peso 0 kg`);
	}

	return validationOf(errors, warnings, tagged.length);
};

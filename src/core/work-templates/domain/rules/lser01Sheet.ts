import type { Lser01Metadata, WorkTemplateScanRow } from '../entities/TroopSheet';
import { duplicatedTags, type SheetChecks, validationOf } from './sheetChecks';

export const emptyLser01Metadata = (): Lser01Metadata => ({
	service_order_id: null,
	orden: '',
	start_date: new Date().toISOString().slice(0, 10),
	paddock_id: null,
	potrero: '',
	toros: [],
	responsable: '',
	observaciones: ''
});

/** The bull box as read: comma, semicolon or line separated tags. */
export const splitBullTags = (value: unknown): string[] =>
	String(value ?? '')
		.split(/[,;\n]+/)
		.map((tag) => tag.trim())
		.filter(Boolean);

export const lser01RowKey = (row: WorkTemplateScanRow, index: number): string => String(row.id ?? `idx-${index}`);

const isBatchId = (written: string): boolean => /^\d+$/.test(written.trim());

/** The batch cell says something that is not an ID. */
const isWrittenByName = ({ lote_id }: WorkTemplateScanRow): boolean => Boolean(lote_id?.trim()) && !isBatchId(lote_id);

/** The rows whose batch was written by its name, now by its ID. Null when none of them resolves. */
export function withBatchesResolved(
	rows: WorkTemplateScanRow[],
	batches: { id: number; name: string }[]
): WorkTemplateScanRow[] | null {
	const idByName = new Map([...batches].reverse().map(({ id, name }) => [name.trim().toLowerCase(), id]));
	const idOf = (row: WorkTemplateScanRow) =>
		isWrittenByName(row) ? idByName.get(row.lote_id.trim().toLowerCase()) : undefined;

	if (!rows.some(idOf)) return null;

	return rows.map((row) => {
		const id = idOf(row);

		return id ? { ...row, lote_id: String(id) } : row;
	});
}

/** The start of the service as the server reads it. */
export const toLser01Payload = (metadata: Lser01Metadata, rows: WorkTemplateScanRow[]) => ({
	service_order_id: metadata.service_order_id,
	start_date: metadata.start_date,
	paddock_id: metadata.paddock_id,
	toros: metadata.toros.map((tag) => tag.trim()).filter(Boolean),
	responsable: metadata.responsable.trim() || null,
	observaciones: metadata.observaciones.trim() || null,
	// Every row is sent, blanks included: the backend reports errors by position in this array.
	rows: rows.map((r) => ({
		caravana: r.caravana.trim(),
		lote_id: r.lote_id && isBatchId(r.lote_id) ? Number(r.lote_id.trim()) : null,
		observations: r.observations?.trim() || null
	}))
});

/** What blocks or warns an LSER-01 load before it is sent. */
export const checkLser01 = (metadata: Lser01Metadata, rows: WorkTemplateScanRow[]): SheetChecks => {
	const errors: string[] = [];
	const warnings: string[] = [];

	if (!metadata.service_order_id) errors.push('Elegí la orden de servicio planificada de la planilla');

	if (metadata.toros.length === 0) errors.push('Anotá los toros que salieron');

	if (!metadata.start_date) errors.push('Fecha de salida de los toros requerida');

	const unreadable = rows.filter((r) => r.caravana.trim() && isWrittenByName(r)).map((r) => r.caravana);

	if (unreadable.length > 0) {
		errors.push(`Lote ilegible en ${unreadable.join(', ')}: elegí el lote de la orden`);
	}

	const femaleTags = rows.map((r) => r.caravana.trim().toUpperCase()).filter(Boolean);

	if (femaleTags.length === 0) errors.push('Sin vientres registrados en la planilla');

	const duplicates = duplicatedTags(femaleTags);

	if (duplicates.length > 0) warnings.push(`Caravanas duplicadas: ${duplicates.join(', ')}`);

	return validationOf(errors, warnings, femaleTags.length);
};

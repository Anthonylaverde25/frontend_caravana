import type { WeaningType } from '@/core/weaning-orders/domain/entities/WeaningType';
import type { Cact01Destination, Cact01Metadata, Cact01Row } from '../entities/Cact01Sheet';
import { duplicatedTags, type SheetChecks, validationOf } from './sheetChecks';

const nullIfBlank = (value: string): string | null => value.trim() || null;

const numberOrNull = (value: string): number | null => {
	const clean = value.trim().replace(',', '.');

	return clean === '' || !Number.isFinite(Number(clean)) ? null : Number(clean);
};

/** Destinations travel RESOLVED: the backend never looks a batch up by the name read off paper. */
const destinationOf = (destination: Cact01Destination) => ({
	key: destination.key,
	target_batch_id: destination.mode === 'existing' ? destination.batchId : null,
	new_batch:
		destination.mode === 'new'
			? {
					name: destination.name.trim(),
					activity_id: destination.activityId,
					batch_type_id: destination.batchTypeId,
					is_confined: destination.isConfined
				}
			: null
});

const rowOf = (row: Cact01Row) => ({
	caravana: row.caravana.trim(),
	peso_actual: numberOrNull(row.peso_actual),
	// Filled from the system, not read: sending it would "control" the animal against itself.
	// The sex is never sent: in a transfer it is the animal's, not the sheet's.
	categoria: row.systemFilled?.categoria ? null : nullIfBlank(row.categoria),
	dientes: nullIfBlank(row.dientes),
	destination_key: row.destination_key,
	manejo: nullIfBlank(row.manejo),
	cs_nueva: nullIfBlank(row.cs_nueva),
	observations: nullIfBlank(row.observations)
});

/** The movement as the server reads it. */
export const toCact01Payload = (
	metadata: Cact01Metadata,
	sourceBatchId: number | null,
	destinations: Cact01Destination[],
	rows: Cact01Row[],
	/**
	 * The transfer order the sheet fulfils, once resolved from the code in its header. Null is a
	 * valid answer: the order is not mandatory.
	 */
	transferOrderId: number | null
) => ({
	// Where the order was born. Only reaches the notes of the movement, but it matters there.
	origin: 'SHEET',
	transfer_order_id: transferOrderId,
	// What the paper carries, resolved or not. Blank: the server creates the order on confirming.
	// A code that did not resolve: the server rejects it instead.
	orden_transferencia: nullIfBlank(metadata.orden_transferencia),
	source_batch_id: sourceBatchId,
	fecha_movimiento: metadata.fecha_movimiento,
	actividad_origen: nullIfBlank(metadata.actividad_origen),
	// The id is what the backend validates every destination against; the text below is only what
	// the paper said, kept for the control message.
	actividad_destino_id: metadata.actividad_destino_id,
	actividad_destino: nullIfBlank(metadata.actividad_destino),
	sistema_manejo: nullIfBlank(metadata.sistema_manejo),
	total_cabezas: numberOrNull(metadata.total_cabezas),
	peso_total: numberOrNull(metadata.peso_total),
	responsable: nullIfBlank(metadata.responsable),
	observaciones: nullIfBlank(metadata.observaciones),
	destinations: destinations.map(destinationOf),
	// Every row is sent, blanks included: the backend reports errors by position in this array.
	rows: rows.map(rowOf)
});

export type Cact01Payload = ReturnType<typeof toCact01Payload>;

/** An order is asked for precisely because the code on the paper found none: it is never sent. */
export const withoutOrderCode = (sheet: Cact01Payload): Cact01Payload => ({ ...sheet, orden_transferencia: null });

/** The sheet, with how the calves it parts from their mothers are weaned once that was answered. */
export const withWeaningType = (sheet: Cact01Payload, weaningType?: WeaningType) =>
	weaningType ? { ...sheet, weaning_type: weaningType } : sheet;

/** The header box where the review shows an objection to a field that was sent. */
export const cact01HeaderField = (field: string): string => (field.startsWith('destinations') ? 'destinations' : field);

interface Cact01Load {
	metadata: Cact01Metadata;
	rows: Cact01Row[];
	sourceBatchId: number | null;
	/** A page whose header disagrees, waiting for the operator to decide. */
	pendingPage: object | null;
	missingPages: number[];
}

/** What blocks or warns a CACT-01 load before it is sent. `destinationIssues` are those of its batches. */
export const checkCact01 = (load: Cact01Load, destinationIssues: string[]): SheetChecks => {
	const { metadata, rows, sourceBatchId, pendingPage, missingPages } = load;
	const errors: string[] = [];
	const warnings: string[] = [];

	if (!sourceBatchId) errors.push('Elegí el lote de origen');

	if (!metadata.fecha_movimiento) errors.push('Fecha del movimiento requerida');

	if (pendingPage) errors.push('Hay una hoja con un encabezado distinto pendiente de decidir');

	// Everything the backend would reject as a header error, surfaced before the operator spends a
	// round trip on it.
	errors.push(...destinationIssues);

	const tags = rows.map((r) => r.caravana.trim().toUpperCase()).filter(Boolean);

	if (tags.length === 0) errors.push('Sin animales registrados en la planilla');

	const duplicates = duplicatedTags(tags);

	if (duplicates.length > 0) warnings.push(`Caravanas duplicadas: ${duplicates.join(', ')}`);

	const unreadable = rows.filter(
		(r) => r.peso_actual.trim() !== '' && !Number.isFinite(Number(r.peso_actual.replace(',', '.')))
	).length;

	if (unreadable > 0) errors.push(`${unreadable} peso(s) que no son un número`);

	if (missingPages.length > 0) warnings.push(`Faltan hojas: ${missingPages.join(', ')}`);

	return validationOf(errors, warnings, tags.length);
};

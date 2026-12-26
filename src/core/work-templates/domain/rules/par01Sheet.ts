import type { BirthOrder } from '@/core/birth-orders/domain/entities/BirthOrder';
import type { WeighingIncidentDeclaration } from '@/core/weighing/domain/entities/WeighingIncident';
import type { Par01Metadata, Par01Row } from '../entities/Par01Sheet';
import type { SheetError, SheetHeaderError, SheetRefusal } from '../entities/SheetRefusal';
import { type SheetChecks, validationOf } from './sheetChecks';
import { rowErrorsById } from './sheetRepair';

/** What the server objected to, by row id and by header field: marked on the review, never a separate step. */
export interface Par01Problems {
	header: SheetHeaderError[];
	byRowId: Record<string, SheetError[]>;
}

export const NO_PROBLEMS: Par01Problems = { header: [], byRowId: {} };

/** A row that says nothing — no mother, no outcome, no calf — is a blank line of the paper. */
const isBlank = (row: Par01Row): boolean =>
	[row.caravana_madre, row.resultado, row.caravana_cria, row.sexo, row.peso].every((cell) => !cell.trim()) &&
	!row.fecha_nacimiento;

/** The rows that are sent: the ones that say something. */
export const writtenRows = (rows: Par01Row[]): Par01Row[] => rows.filter((row) => !isBlank(row));

/** The sheet as the server reads it, for confirming it and for obtaining its order alike. */
export const toPar01Payload = (
	metadata: Par01Metadata,
	sent: Par01Row[],
	birthOrderId: number | null,
	weighingIncident: WeighingIncidentDeclaration | null
) => ({
	birth_order_id: birthOrderId,
	orden_paricion: metadata.orden_paricion || null,
	fecha_recorrida: metadata.fecha_recorrida || null,
	lote: metadata.lote || null,
	responsable: metadata.responsable || null,
	observaciones: metadata.observaciones || null,
	rows: sent.map((row) => ({
		caravana_madre: row.caravana_madre,
		resultado: row.resultado || null,
		caravana_cria: row.caravana_cria || null,
		sexo: row.sexo || null,
		peso: row.peso === '' ? null : row.peso,
		no_pesado: row.peso === '' && row.no_pesado !== '',
		raza: row.raza || null,
		pelaje: row.pelaje || null,
		dientes: row.dientes === '' ? 0 : Number(row.dientes),
		father_id: row.father_id === '' ? null : Number(row.father_id),
		fecha_nacimiento: row.fecha_nacimiento || null,
		observations: row.observations || null,
		fuera_de_orden: row.fuera_de_orden !== ''
	})),
	weighing_incident: weighingIncident
});

/** A refusal as the review marks it, by row id and by header field. */
export function par01ProblemsOf(refusal: SheetRefusal, sent: Par01Row[]): Par01Problems {
	const byRowId = rowErrorsById(
		refusal,
		sent.map(({ id }) => id)
	);
	const header = [
		...refusal.headerErrors,
		...Object.values(refusal.fieldErrors ?? {}).map(([message]) => ({ field: 'rows', code: 'SHAPE', message }))
	];

	if (header.length === 0 && Object.keys(byRowId).length === 0) {
		header.push({ field: 'rows', code: 'INVALID', message: refusal.message ?? 'La planilla tiene errores.' });
	}

	return { header, byRowId };
}

/** The order the sheet names: its code as written, and the order it found. */
interface NamedOrder {
	code: string;
	notFound: boolean;
	order: Pick<BirthOrder, 'code' | 'is_open' | 'status_label'> | null;
}

/** What blocks or warns a PAR-01 load before it is sent. */
export const checkPar01 = (
	{ rows, missingPages }: { rows: Par01Row[]; missingPages: number[] },
	{ code, notFound, order }: NamedOrder
): SheetChecks => {
	const errors: string[] = [];
	const warnings: string[] = [];
	const resolved = rows.filter((r) => r.caravana_madre.trim() !== '' && r.resultado.trim() !== '');
	const withoutDate = resolved.filter((r) => !r.fecha_nacimiento).length;

	if (!code) {
		warnings.push('La planilla no trae número de orden de parición: obtené la orden o se creará una al confirmar');
	} else if (notFound) {
		errors.push(`La orden ${code} no existe: corregí el código o borralo`);
	} else if (order && !order.is_open) {
		errors.push(`La orden ${order.code} está ${order.status_label.toLowerCase()}: no admite más partos`);
	}

	if (resolved.length === 0) errors.push('Ningún vientre tiene resultado marcado');

	if (withoutDate > 0) errors.push(`${withoutDate} vientre(s) con resultado y sin fecha`);

	if (missingPages.length > 0) warnings.push(`Faltan hojas: ${missingPages.join(', ')}`);

	return validationOf(errors, warnings, resolved.length);
};

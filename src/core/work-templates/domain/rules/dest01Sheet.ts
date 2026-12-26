import type { WeaningOrder } from '@/core/weaning-orders/domain/entities/WeaningOrder';
import { weaningTypeFromText } from '@/core/weaning-orders/domain/rules/weaningType';
import type { WeighingIncidentDeclaration } from '@/core/weighing/domain/entities/WeighingIncident';
import type {
	Dest01BatchTarget,
	Dest01DestinationMode,
	Dest01Destinations,
	Dest01Metadata,
	Dest01Row
} from '../entities/Dest01Sheet';
import { normalizeDestinationKey } from './destinationKey';
import { duplicatedTags, type SheetChecks, validationOf } from './sheetChecks';
import { reviewWeightIssues } from './troopWeights';

const nullIfBlank = (value: string): string | null => value.trim() || null;

const destinationOf = (key: string, target: Dest01BatchTarget) => {
	if (target.mode === 'stay') return { key, target_batch_id: null, new_batch: null, stays_in_place: true };

	return target.mode === 'existing'
		? { key, target_batch_id: target.batchId, new_batch: null }
		: { key, target_batch_id: null, new_batch: { name: target.name.trim(), is_confined: target.isConfined } };
};

const destinationsOf = ({ mode, target, perAnimalKeys, perAnimalTargets }: Dest01Destinations) =>
	mode === 'per_animal'
		? perAnimalKeys.filter((key) => perAnimalTargets[key]).map((key) => destinationOf(key, perAnimalTargets[key]))
		: [destinationOf(normalizeDestinationKey(target.name) || 'DESTETE', target)];

/** The weaning as the server reads it. */
export const toDest01Payload = (
	metadata: Dest01Metadata,
	where: Dest01Destinations,
	rows: Dest01Row[],
	weighingIncident: WeighingIncidentDeclaration | null
) => ({
	weaning_order_id: where.weaningOrderId,
	// The code as read: a code that found no order is rejected, a blank one creates it.
	orden_destete: nullIfBlank(metadata.orden_destete),
	destination_mode: where.mode,
	destinations: destinationsOf(where),
	sistema_manejo: nullIfBlank(metadata.sistema_manejo),
	fecha_destete: metadata.fecha_destete,
	tipo_destete: nullIfBlank(metadata.tipo_destete),
	lote_origen: nullIfBlank(metadata.lote_origen),
	responsable: nullIfBlank(metadata.responsable),
	observaciones: nullIfBlank(metadata.observaciones),
	// Every row is sent, blanks included: the backend reports errors by position in this array.
	rows: rows.map((r) => ({
		caravana: r.caravana.trim(),
		caravana_madre: nullIfBlank(r.caravana_madre),
		peso: r.peso.trim() === '' ? null : r.peso.trim().replace(',', '.'),
		no_pesado: r.peso.trim() === '' && r.no_pesado === 'X',
		observations: nullIfBlank(r.observations),
		cs_nueva: nullIfBlank(r.cs_nueva),
		// A blank batch on a per-animal sheet is a calf without destination: never the header's.
		destination_key: where.mode === 'per_animal' ? normalizeDestinationKey(r.lote_destino) : '',
		manejo: nullIfBlank(r.manejo)
	})),
	weighing_incident: weighingIncident
});

/** The header box where the review shows an objection to a field that was sent. */
export const dest01HeaderField = (field: string): string =>
	field === 'target_batch_id' || field === 'new_batch_name' || field.startsWith('destinations')
		? 'lote_destete'
		: field;

interface Dest01Load {
	metadata: Dest01Metadata;
	rows: Dest01Row[];
	destinationMode: Dest01DestinationMode;
	target: Dest01BatchTarget;
	perAnimalNames: { key: string }[];
	perAnimalTargets: Record<string, Dest01BatchTarget>;
	/** A page whose header disagrees, waiting for the operator to decide. */
	pendingPage: object | null;
	missingPages: number[];
}

/** The order the sheet names: its code as written, and the order it found. */
interface NamedOrder {
	code: string;
	notFound: boolean;
	order: Pick<WeaningOrder, 'code' | 'is_open' | 'status_label'> | null;
}

const isUnresolved = (target: Dest01BatchTarget | undefined): boolean =>
	!target || (target.mode === 'existing' ? !target.batchId : !target.name.trim() || target.isConfined === null);

const orderErrors = ({ code, notFound, order }: NamedOrder): string[] => {
	if (notFound) return [`La orden ${code} no existe: corregí el código o borralo`];

	return order && !order.is_open
		? [`La orden ${order.code} está ${order.status_label.toLowerCase()}: no admite más destetes`]
		: [];
};

const destinationErrors = ({
	destinationMode,
	target,
	rows,
	perAnimalNames,
	perAnimalTargets
}: Dest01Load): string[] => {
	if (destinationMode === 'single') {
		if (!isUnresolved(target)) return [];

		return [
			target.mode === 'existing'
				? 'Elegí el lote de destete existente'
				: 'Completá el lote de destete nuevo: nombre y manejo (corral o pastura)'
		];
	}

	const errors: string[] = [];
	const withoutBatch = rows.filter((r) => r.caravana.trim() !== '' && r.lote_destino.trim() === '').length;
	const pending = perAnimalNames.filter(({ key }) => isUnresolved(perAnimalTargets[key])).length;

	if (withoutBatch > 0) errors.push(`${withoutBatch} cría(s) sin lote de destete: completalo en su fila`);

	if (pending > 0) errors.push(`Resolvé ${pending} lote(s) de destete: existente, o nuevo con su manejo`);

	return errors;
};

const weightFindings = (rows: Dest01Row[]): { errors: string[]; warnings: string[] } => {
	const errors: string[] = [];
	const warnings: string[] = [];
	const unreadable = rows.filter(
		(r) => r.peso.trim() !== '' && !Number.isFinite(Number(r.peso.replace(',', '.')))
	).length;
	const issues = Object.values(reviewWeightIssues(rows));
	const zeros = issues.filter((issue) => issue.severity === 'error').length;
	const outliers = issues.length - zeros;

	if (unreadable > 0) errors.push(`${unreadable} peso(s) que no son un número`);

	if (zeros > 0) errors.push(`${zeros} peso(s) en cero o negativos: corríjalos o déjelos vacíos`);

	if (outliers > 0) warnings.push(`${outliers} peso(s) muy lejos del resto de la tropa: revíselos en la tabla`);

	return { errors, warnings };
};

/** What blocks or warns a DEST-01 load before it is sent: order, destination batches, date and weights. */
export const checkDest01 = (load: Dest01Load, named: NamedOrder): SheetChecks => {
	const { metadata, rows, pendingPage, missingPages } = load;
	const errors = [...orderErrors(named), ...destinationErrors(load)];
	const warnings: string[] = [];

	if (metadata.tipo_destete.trim() && !weaningTypeFromText(metadata.tipo_destete)) {
		errors.push('El tipo de destete leído no es uno solo: elegí uno o dejalo vacío');
	}

	if (!metadata.fecha_destete) errors.push('Fecha de destete requerida');

	if (pendingPage) errors.push('Hay una hoja con un encabezado distinto pendiente de decidir');

	const calfTags = rows.map((r) => r.caravana.trim().toUpperCase()).filter(Boolean);

	if (calfTags.length === 0) errors.push('Sin crías registradas en la planilla');

	const duplicates = duplicatedTags(calfTags);

	if (duplicates.length > 0) warnings.push(`Caravanas duplicadas: ${duplicates.join(', ')}`);

	const weights = weightFindings(rows);
	errors.push(...weights.errors);
	warnings.push(...weights.warnings);

	if (missingPages.length > 0) warnings.push(`Faltan hojas: ${missingPages.join(', ')}`);

	return validationOf(errors, warnings, calfTags.length);
};

import { weaningTypeFromText } from '@/features/weaning-orders/types';
import type { useDest01Pages } from '../../hooks/useDest01Pages';
import type { useDest01WeaningOrder } from '../../hooks/useDest01WeaningOrder';
import { reviewWeightIssues } from '../../utils/weightOutliers';
import { duplicatedTags, validationOf } from '../shared';

type Dest01State = ReturnType<typeof useDest01Pages>;
type Dest01Order = ReturnType<typeof useDest01WeaningOrder>;

/** What blocks or warns a DEST-01 load before it is sent: order, destination batches, date and weights. */
export const validateDest01 = (dest01: Dest01State, order: Dest01Order) => {
	const errors: string[] = [];
	const warnings: string[] = [];
	const { target, metadata } = dest01;
	const unresolved = (t: typeof target | undefined) =>
		!t || (t.mode === 'existing' ? !t.batchId : !t.name.trim() || t.isConfined === null);

	if (order.notFound) {
		errors.push(`La orden ${order.code} no existe: corregí el código o borralo`);
	} else if (order.order && !order.order.is_open) {
		errors.push(
			`La orden ${order.order.code} está ${order.order.status_label.toLowerCase()}: no admite más destetes`
		);
	}

	if (dest01.destinationMode === 'single') {
		if (unresolved(target)) {
			errors.push(
				target.mode === 'existing'
					? 'Elegí el lote de destete existente'
					: 'Completá el lote de destete nuevo: nombre y manejo (corral o pastura)'
			);
		}
	} else {
		const withoutBatch = dest01.rows.filter((r) => r.caravana.trim() !== '' && r.lote_destino.trim() === '').length;

		if (withoutBatch > 0) {
			errors.push(`${withoutBatch} cría(s) sin lote de destete: completalo en su fila`);
		}

		const pendingTargets = dest01.perAnimalNames.filter((entry) => unresolved(dest01.perAnimalTargets[entry.key]));

		if (pendingTargets.length > 0) {
			errors.push(`Resolvé ${pendingTargets.length} lote(s) de destete: existente, o nuevo con su manejo`);
		}
	}

	if (metadata.tipo_destete.trim() && !weaningTypeFromText(metadata.tipo_destete)) {
		errors.push('El tipo de destete leído no es uno solo: elegí uno o dejalo vacío');
	}

	if (!metadata.fecha_destete) errors.push('Fecha de destete requerida');

	if (dest01.pendingPage) errors.push('Hay una hoja con un encabezado distinto pendiente de decidir');

	const calfTags = dest01.rows.map((r) => r.caravana.trim().toUpperCase()).filter(Boolean);

	if (calfTags.length === 0) errors.push('Sin crías registradas en la planilla');

	const duplicates = duplicatedTags(calfTags);

	if (duplicates.length > 0) warnings.push(`Caravanas duplicadas: ${duplicates.join(', ')}`);

	const invalidWeights = dest01.rows.filter(
		(r) => r.peso.trim() !== '' && !Number.isFinite(Number(r.peso.replace(',', '.')))
	);

	if (invalidWeights.length > 0) errors.push(`${invalidWeights.length} peso(s) que no son un número`);

	const weightIssues = Object.values(reviewWeightIssues(dest01.rows));
	const zeroWeights = weightIssues.filter((issue) => issue.severity === 'error').length;
	const outlierWeights = weightIssues.length - zeroWeights;

	if (zeroWeights > 0) errors.push(`${zeroWeights} peso(s) en cero o negativos: corríjalos o déjelos vacíos`);

	if (outlierWeights > 0) {
		warnings.push(`${outlierWeights} peso(s) muy lejos del resto de la tropa: revíselos en la tabla`);
	}

	if (dest01.missingPages.length > 0) warnings.push(`Faltan hojas: ${dest01.missingPages.join(', ')}`);

	return validationOf(errors, warnings, calfTags.length);
};

import type { CaravanDatasheet } from '@/core/caravans/domain/entities/CaravanDatasheet';
import {
	EMPTY,
	formatAnimalIdentifier,
	formatAnimalStatus,
	formatBoolean,
	formatCastration,
	formatDate,
	formatDateTime,
	formatDehorning,
	formatKg,
	formatPhysiologicalState,
	formatProvenance,
	formatSex,
	formatShrunkCondition,
	formatSignedKg,
	formatSires,
	formatText,
	formatWeighingMethod
} from './caravanDatasheetFormatters';
import { pushSection, rowLine } from './caravanDatasheetCsv';

export function appendHeaderAndIdentityCsv(lines: string[], ds: CaravanDatasheet): void {
	const { animal } = ds;

	pushSection(lines, 'ENCABEZADO');
	lines.push(rowLine(['Empresa', ds.company.name ?? EMPTY]));
	lines.push(rowLine(['CUIT', ds.company.cuit ?? EMPTY]));
	lines.push(rowLine(['RENSPA Empresa', ds.company.renspa ?? EMPTY]));
	lines.push(rowLine(['Fecha de emisión', formatDateTime(ds.generated_at)]));
	lines.push(rowLine(['Animal', formatAnimalIdentifier(animal)]));

	pushSection(lines, '1. IDENTIFICACION Y DATOS GENERALES');
	lines.push(rowLine(['Campo', 'Valor']));
	lines.push(rowLine(['Caravana', formatAnimalIdentifier(animal)]));
	lines.push(rowLine(['Etiqueta', animal.label]));
	lines.push(rowLine(['Estado', formatAnimalStatus(animal)]));
	lines.push(rowLine(['Sexo', formatSex(animal.sex)]));
	lines.push(
		rowLine(['Categoría', [animal.category_name, animal.subcategory_name].filter(Boolean).join(' / ') || EMPTY])
	);
	lines.push(rowLine(['Raza', formatText(animal.breed)]));
	lines.push(rowLine(['Pelaje / Color', formatText(animal.color)]));
	lines.push(rowLine(['Dentición', animal.teeth != null ? `${animal.teeth} dientes` : EMPTY]));
	lines.push(rowLine(['Lote actual', formatText(animal.batch_name || 'Sin lote')]));
	lines.push(rowLine(['Establecimiento', formatText(animal.farm_name)]));
	lines.push(rowLine(['RENSPA', formatText(animal.renspa)]));
	lines.push(rowLine(['Fecha de ingreso', formatDate(animal.entry_date)]));
	lines.push(
		rowLine(['Origen / Proveedor', formatText(animal.provider_name || formatProvenance(animal.provenance))])
	);
	lines.push(rowLine(['Peso ingreso', formatKg(animal.entry_weight)]));
	lines.push(rowLine(['Peso actual', formatKg(animal.current_weight)]));

	if (animal.exit_weight != null) {
		lines.push(rowLine(['Peso egreso', formatKg(animal.exit_weight)]));
	}

	if (animal.sex === 'M' || animal.castration) {
		lines.push(rowLine(['Castración', formatCastration(animal.castration)]));
	}
	if (animal.sex === 'M' || animal.dehorning) {
		lines.push(rowLine(['Descorne', formatDehorning(animal.dehorning)]));
	}

	if (animal.death) {
		lines.push(rowLine(['Fecha de muerte', formatDate(animal.death.date)]));
		lines.push(rowLine(['Causa de muerte', formatText(animal.death.cause)]));
		lines.push(rowLine(['Observaciones muerte', formatText(animal.death.observations)]));
	}

	if (animal.exit) {
		lines.push(rowLine(['Fecha de venta', formatDate(animal.exit.date)]));
		lines.push(rowLine(['Orden de salida', formatText(animal.exit.order_code)]));
	}
}

export function appendWeightsAndReproductionCsv(lines: string[], ds: CaravanDatasheet): void {
	pushSection(lines, '2. EVOLUCION PONDERAL');

	if (!ds.weights.allowed) {
		lines.push(rowLine(['Sin permisos para visualizar el historial de pesajes.']));
	} else {
		if (ds.weights.summary) {
			const s = ds.weights.summary;
			lines.push(rowLine(['Peso ingreso', formatKg(s.entry_weight), 'Peso actual', formatKg(s.current_weight)]));
			lines.push(
				rowLine([
					'Ganancia total',
					formatSignedKg(s.total_gain_kg),
					'ADPV (kg/día)',
					s.adpv_kg_day != null ? formatKg(s.adpv_kg_day, 2) : EMPTY
				])
			);
			lines.push(rowLine(['Días evaluados', s.days_tracked ?? EMPTY, 'Total pesajes', s.total_weighings]));
		}

		lines.push(
			rowLine(['Fecha', 'Peso (kg)', 'Diferencia', 'Tipo', 'Método', 'Condición', 'Afecta ADPV', 'Notas'])
		);
		ds.weights.records.forEach((r) => {
			lines.push(
				rowLine([
					formatDate(r.date),
					r.weight,
					formatSignedKg(r.diff_prev),
					formatText(r.weighing_type),
					formatWeighingMethod(r.method),
					formatShrunkCondition(r.shrunk_condition, r.shrink_pct),
					formatBoolean(r.affects_adpv),
					formatText(r.notes)
				])
			);
		});
	}

	pushSection(lines, '3. REPRODUCCION');

	if (!ds.reproduction.allowed) {
		lines.push(rowLine(['Sin permisos para visualizar la información reproductiva.']));
		return;
	}

	const r = ds.reproduction;
	lines.push(rowLine(['Aptitud reproductiva', formatBoolean(r.is_breeding_eligible, 'Apto/a', 'No apto/a')]));
	lines.push(rowLine(['Motivo exclusión', formatText(r.exclusion_reason)]));
	lines.push(rowLine(['Estado reproductivo', formatText(r.reproductive_status)]));
	lines.push(rowLine(['Estado fisiológico', formatPhysiologicalState(r.physiological_state)]));
	lines.push(rowLine(['Natimortos', r.stillborn_count, 'Último natimorto', formatDate(r.last_stillborn_date)]));

	if (r.active_gestation) {
		lines.push(
			rowLine([
				'Gestación activa - Inicio',
				formatDate(r.active_gestation.service_start_date),
				'Parto estimado',
				formatDate(r.active_gestation.estimated_calving_date),
				'Toros',
				formatSires(r.active_gestation.sires)
			])
		);
	}

	const history = r.reproductive_history ?? [];
	if (history.length > 0) {
		lines.push(rowLine(['Fecha', 'Hecho reproductivo', 'Detalle']));
		history.forEach((e) => {
			lines.push(rowLine([formatDate(e.date), formatText(e.title), formatText(e.detail)]));
		});
	}

	if (r.gestations_history.length > 0) {
		lines.push(rowLine(['Estado', 'Servicio', 'Tacto', 'Parto Est.', 'Parto Real', 'Resultado', 'Toros', 'Notas']));
		r.gestations_history.forEach((g) => {
			lines.push(
				rowLine([
					formatText(g.status),
					formatDate(g.service_start_date),
					formatDate(g.diagnosis_date),
					formatDate(g.estimated_calving_date),
					formatDate(g.calving_date),
					formatText(g.outcome),
					formatSires(g.sires),
					formatText(g.notes)
				])
			);
		});
	}

	if (r.bull_evaluations.length > 0) {
		lines.push(rowLine(['Fecha evaluación', 'Resultado', 'Circ. Escrotal (cm)', 'Observaciones']));
		r.bull_evaluations.forEach((e) => {
			lines.push(
				rowLine([
					formatDate(e.date),
					formatText(e.result),
					e.scrotal_circumference ?? EMPTY,
					formatText(e.notes)
				])
			);
		});
	}
}

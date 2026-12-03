import type { CaravanDatasheet } from '@/core/caravans/domain/entities/CaravanDatasheet';
import {
	EMPTY,
	formatAnimalStatus,
	formatBoolean,
	formatCastration,
	formatDate,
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
import {
	drawDataTable,
	drawKeyValuePairs,
	drawNotice,
	drawSectionHeading,
	drawSubtitle,
	type PdfCursor
} from './caravanDatasheetPdfPrimitives';

export function renderIdentitySection(ctx: PdfCursor, ds: CaravanDatasheet): void {
	const { animal } = ds;
	drawSectionHeading(ctx, '1. Identificación y Datos Generales');

	const pairs: (readonly [string, string])[] = [
		['Caravana', formatText(animal.identification || animal.label)],
		['Estado', formatAnimalStatus(animal)],
		['Sexo', formatSex(animal.sex)],
		['Categoría', [animal.category_name, animal.subcategory_name].filter(Boolean).join(' / ') || EMPTY],
		['Raza', formatText(animal.breed)],
		['Pelaje / Color', formatText(animal.color)],
		['Dentición', animal.teeth != null ? `${animal.teeth} dientes` : EMPTY],
		['Lote actual', formatText(animal.batch_name || 'Sin lote')],
		['Establecimiento', formatText(animal.farm_name)],
		['RENSPA', formatText(animal.renspa)],
		['Fecha de ingreso', formatDate(animal.entry_date)],
		['Origen / Proveedor', formatText(animal.provider_name || formatProvenance(animal.provenance))],
		['Peso ingreso', formatKg(animal.entry_weight)],
		['Peso actual', formatKg(animal.current_weight)]
	];

	if (animal.tagged_at) {
		pairs.push(['Fecha caravaneo', formatDate(animal.tagged_at)]);
	}

	if (animal.exit_weight != null) {
		pairs.push(['Peso egreso', formatKg(animal.exit_weight)]);
	}

	if (animal.sex === 'M' || animal.castration) {
		pairs.push(['Castración', formatCastration(animal.castration)]);
	}
	if (animal.sex === 'M' || animal.dehorning) {
		pairs.push(['Descorne', formatDehorning(animal.dehorning)]);
	}

	if (animal.death) {
		pairs.push(['Fecha de muerte', formatDate(animal.death.date)]);
		pairs.push(['Causa de muerte', formatText(animal.death.cause)]);

		if (animal.death.observations) {
			pairs.push(['Obs. muerte', animal.death.observations]);
		}
	}

	if (animal.exit) {
		pairs.push(['Fecha de venta', formatDate(animal.exit.date)]);
		pairs.push(['Orden de salida', formatText(animal.exit.order_code)]);
	}

	drawKeyValuePairs(ctx, pairs);
}

export function renderWeightsSection(ctx: PdfCursor, ds: CaravanDatasheet): void {
	drawSectionHeading(ctx, '2. Evolución Ponderal');

	if (!ds.weights.allowed) {
		drawNotice(ctx, 'Sin permisos para visualizar el historial de pesajes.');
		return;
	}

	const { summary, records } = ds.weights;

	if (summary) {
		drawKeyValuePairs(ctx, [
			['Peso ingreso', formatKg(summary.entry_weight)],
			['Peso actual', formatKg(summary.current_weight)],
			['Ganancia total', formatSignedKg(summary.total_gain_kg)],
			['ADPV', summary.adpv_kg_day != null ? `${formatKg(summary.adpv_kg_day, 2)}/día` : EMPTY],
			['Días evaluados', summary.days_tracked != null ? `${summary.days_tracked} días` : EMPTY],
			['Total pesajes', String(summary.total_weighings)]
		]);
	}

	if (records.length === 0) {
		drawNotice(ctx, 'Sin pesajes registrados para este animal.');
		return;
	}

	drawDataTable(
		ctx,
		['Fecha', 'Peso', 'Dif.', 'Tipo', 'Método', 'Condición', 'ADPV', 'Notas'],
		records.map((r) => [
			formatDate(r.date),
			formatKg(r.weight),
			formatSignedKg(r.diff_prev),
			formatText(r.weighing_type),
			formatWeighingMethod(r.method),
			formatShrunkCondition(r.shrunk_condition, r.shrink_pct),
			formatBoolean(r.affects_adpv),
			formatText(r.notes)
		])
	);
}

export function renderReproductionSection(ctx: PdfCursor, ds: CaravanDatasheet): void {
	const repro = ds.reproduction;
	const isMale = ds.animal.sex === 'M';
	drawSectionHeading(ctx, isMale ? '3. Reproducción y Evaluaciones de Toro' : '3. Reproducción');

	if (!repro.allowed) {
		drawNotice(ctx, 'Sin permisos para visualizar la información reproductiva.');
		return;
	}

	const pairs: (readonly [string, string])[] = [
		['Aptitud reproductiva', formatBoolean(repro.is_breeding_eligible, 'Apto/a', 'No apto/a')],
		['Motivo exclusión', formatText(repro.exclusion_reason)],
		['Estado reproductivo', formatText(repro.reproductive_status)],
		['Estado fisiológico', formatPhysiologicalState(repro.physiological_state)]
	];

	if (!isMale) {
		pairs.push([
			'Natimortos',
			repro.stillborn_count > 0
				? `${repro.stillborn_count} (último ${formatDate(repro.last_stillborn_date)})`
				: '0'
		]);
	}

	if (repro.active_gestation) {
		const g = repro.active_gestation;
		pairs.push(['Inicio servicio activo', formatDate(g.service_start_date)]);
		pairs.push(['Parto estimado', formatDate(g.estimated_calving_date)]);
		pairs.push(['Meses gestación', g.gestation_months != null ? `${g.gestation_months} meses` : EMPTY]);
		pairs.push(['Parto vencido', formatBoolean(g.calving_overdue)]);
		pairs.push(['Toros asignados', formatSires(g.sires)]);
	}

	drawKeyValuePairs(ctx, pairs);

	const history = repro.reproductive_history ?? [];
	if (history.length > 0) {
		drawSubtitle(ctx, 'Historial reproductivo');
		drawDataTable(
			ctx,
			['Fecha', 'Hecho', 'Detalle'],
			history.map((e) => [formatDate(e.date), formatText(e.title), formatText(e.detail)])
		);
	}

	if (repro.gestations_history.length > 0) {
		drawSubtitle(ctx, 'Historial de gestaciones y partos');
		drawDataTable(
			ctx,
			['Estado', 'Servicio', 'Tacto', 'Parto Est.', 'Parto Real', 'Resultado', 'Toros', 'Notas'],
			repro.gestations_history.map((g) => [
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
	}

	if (repro.bull_evaluations.length > 0) {
		drawSubtitle(ctx, 'Evaluaciones andrológicas de toro');
		drawDataTable(
			ctx,
			['Fecha', 'Resultado', 'Circ. Escrotal (cm)', 'Observaciones'],
			repro.bull_evaluations.map((e) => [
				formatDate(e.date),
				formatText(e.result),
				e.scrotal_circumference != null ? String(e.scrotal_circumference) : EMPTY,
				formatText(e.notes)
			])
		);
	}
}

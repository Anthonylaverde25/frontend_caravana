import type { CaravanDatasheet } from '@/core/caravans/domain/entities/CaravanDatasheet';
import { formatBoolean, formatDate, formatMovementType, formatSex, formatText } from './caravanDatasheetFormatters';
import {
	drawDataTable,
	drawKeyValuePairs,
	drawNotice,
	drawSectionHeading,
	drawSubtitle,
	type PdfCursor
} from './caravanDatasheetPdfPrimitives';

export function renderHealthSection(ctx: PdfCursor, ds: CaravanDatasheet): void {
	drawSectionHeading(ctx, '4. Sanidad y Condición Corporal');

	if (!ds.health.allowed) {
		drawNotice(ctx, 'Sin permisos para visualizar los registros sanitarios.');
		return;
	}

	const { diagnoses, body_conditions: bodyConditions } = ds.health;

	if (diagnoses.length === 0 && bodyConditions.length === 0) {
		drawNotice(ctx, 'Sin diagnósticos sanitarios ni registros de condición corporal.');
		return;
	}

	if (diagnoses.length > 0) {
		drawSubtitle(ctx, 'Diagnósticos y tratamientos');
		drawDataTable(
			ctx,
			['Fecha', 'Diagnóstico', 'Severidad', 'Tratamiento', 'Veterinario', 'Notas'],
			diagnoses.map((d) => [
				formatDate(d.date),
				formatText(d.diagnosis),
				formatText(d.severity),
				formatText(d.treatment),
				formatText(d.veterinarian),
				formatText(d.notes)
			])
		);
	}

	if (bodyConditions.length > 0) {
		drawSubtitle(ctx, 'Condición corporal');
		drawDataTable(
			ctx,
			['Fecha', 'Puntuación', 'Observaciones'],
			bodyConditions.map((b) => [formatDate(b.date), formatText(b.score), formatText(b.notes)])
		);
	}
}

export function renderLineageSection(ctx: PdfCursor, ds: CaravanDatasheet): void {
	const { lineage } = ds;
	drawSectionHeading(ctx, '5. Genealogía y Descendencia');

	const motherLabel = lineage.mother
		? `${formatText(lineage.mother.identification)}${lineage.mother.breed ? ` (${lineage.mother.breed})` : ''}`
		: 'No registrada';
	const fatherLabel = lineage.father
		? `${formatText(lineage.father.identification)}${lineage.father.breed ? ` (${lineage.father.breed})` : ''}`
		: 'No registrado';

	drawKeyValuePairs(ctx, [
		['Madre', motherLabel],
		['Padre', fatherLabel],
		['Fecha nacimiento', formatDate(lineage.birth_date)],
		['Al pie / Lactando', formatBoolean(lineage.is_nursing)]
	]);

	if (lineage.offspring.length > 0) {
		drawSubtitle(ctx, `Descendencia (${lineage.offspring.length})`);
		drawDataTable(
			ctx,
			['Caravana', 'Sexo', 'Nacimiento', 'Categoría'],
			lineage.offspring.map((o) => [
				formatText(o.identification),
				formatSex(o.sex),
				formatDate(o.birth_date),
				formatText(o.category)
			])
		);
	}
}

export function renderTraceabilitySection(ctx: PdfCursor, ds: CaravanDatasheet): void {
	const { movements, category_changes: categoryChanges } = ds.traceability;
	drawSectionHeading(ctx, '6. Trazabilidad');

	if (movements.length === 0 && categoryChanges.length === 0) {
		drawNotice(ctx, 'Sin movimientos ni cambios de categoría registrados.');
		return;
	}

	if (movements.length > 0) {
		drawSubtitle(ctx, 'Historial de movimientos');
		drawDataTable(
			ctx,
			['Fecha', 'Tipo', 'Lote Origen', 'Lote Destino', 'RENSPA Orig.', 'RENSPA Dest.', 'Observaciones'],
			movements.map((m) => [
				formatDate(m.date),
				formatMovementType(m.type),
				formatText(m.from_batch),
				formatText(m.to_batch),
				formatText(m.from_renspa),
				formatText(m.to_renspa),
				formatText(m.observations)
			])
		);
	}

	if (categoryChanges.length > 0) {
		drawSubtitle(ctx, 'Cambios de categoría');
		drawDataTable(
			ctx,
			['Fecha', 'Categoría Anterior', 'Categoría Nueva', 'Causa', 'Origen', 'Notas'],
			categoryChanges.map((c) => [
				formatDate(c.date),
				formatText(c.from_category),
				formatText(c.to_category),
				formatText(c.cause),
				formatText(c.source),
				formatText(c.notes)
			])
		);
	}
}

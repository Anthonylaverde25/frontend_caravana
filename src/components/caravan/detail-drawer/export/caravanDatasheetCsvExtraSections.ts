import type { CaravanDatasheet } from '@/core/caravans/domain/entities/CaravanDatasheet';
import { formatBoolean, formatDate, formatMovementType, formatSex, formatText } from './caravanDatasheetFormatters';
import { pushSection, rowLine } from './caravanDatasheetCsv';

export function appendHealthLineageTraceabilityCsv(lines: string[], ds: CaravanDatasheet): void {
	pushSection(lines, '4. SANIDAD Y CONDICION CORPORAL');

	if (!ds.health.allowed) {
		lines.push(rowLine(['Sin permisos para visualizar los registros sanitarios.']));
	} else {
		lines.push(rowLine(['Fecha', 'Diagnóstico', 'Severidad', 'Tratamiento', 'Veterinario', 'Notas']));
		ds.health.diagnoses.forEach((d) => {
			lines.push(
				rowLine([
					formatDate(d.date),
					formatText(d.diagnosis),
					formatText(d.severity),
					formatText(d.treatment),
					formatText(d.veterinarian),
					formatText(d.notes)
				])
			);
		});

		if (ds.health.body_conditions.length > 0) {
			lines.push(rowLine(['Fecha CC', 'Puntuación', 'Observaciones']));
			ds.health.body_conditions.forEach((b) => {
				lines.push(rowLine([formatDate(b.date), formatText(b.score), formatText(b.notes)]));
			});
		}
	}

	pushSection(lines, '5. GENEALOGIA Y DESCENDENCIA');
	lines.push(
		rowLine([
			'Madre',
			ds.lineage.mother?.identification ?? 'No registrada',
			'Raza madre',
			formatText(ds.lineage.mother?.breed)
		])
	);
	lines.push(
		rowLine([
			'Padre',
			ds.lineage.father?.identification ?? 'No registrado',
			'Raza padre',
			formatText(ds.lineage.father?.breed)
		])
	);
	lines.push(
		rowLine([
			'Nacimiento',
			formatDate(ds.lineage.birth_date),
			'Al pie / Lactando',
			formatBoolean(ds.lineage.is_nursing)
		])
	);

	if (ds.lineage.offspring.length > 0) {
		lines.push(rowLine(['Cría Caravana', 'Sexo', 'Nacimiento', 'Categoría']));
		ds.lineage.offspring.forEach((o) => {
			lines.push(
				rowLine([
					formatText(o.identification),
					formatSex(o.sex),
					formatDate(o.birth_date),
					formatText(o.category)
				])
			);
		});
	}

	pushSection(lines, '6. TRAZABILIDAD');

	if (ds.traceability.movements.length > 0) {
		lines.push(
			rowLine([
				'Fecha',
				'Tipo',
				'Lote Origen',
				'Lote Destino',
				'RENSPA Origen',
				'RENSPA Destino',
				'Observaciones'
			])
		);
		ds.traceability.movements.forEach((m) => {
			lines.push(
				rowLine([
					formatDate(m.date),
					formatMovementType(m.type),
					formatText(m.from_batch),
					formatText(m.to_batch),
					formatText(m.from_renspa),
					formatText(m.to_renspa),
					formatText(m.observations)
				])
			);
		});
	}

	if (ds.traceability.category_changes.length > 0) {
		lines.push(rowLine(['Fecha', 'Categoría Anterior', 'Categoría Nueva', 'Causa', 'Origen', 'Notas']));
		ds.traceability.category_changes.forEach((c) => {
			lines.push(
				rowLine([
					formatDate(c.date),
					formatText(c.from_category),
					formatText(c.to_category),
					formatText(c.cause),
					formatText(c.source),
					formatText(c.notes)
				])
			);
		});
	}
}

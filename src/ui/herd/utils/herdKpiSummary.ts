import type { Batch } from '@/core/batches/domain/entities/Batch';
import { computeHerdKpis, type HerdKpis } from './herdKpis';
import { EMPTY_VALUE, formatKg } from './herdFormat';

export interface HerdKpiSummaryItem {
	id: 'heads' | 'activeBatches' | 'inService' | 'averageWeight' | 'unassigned';
	label: string;
	/** Compact label for single-bar headers (48px height). */
	compactLabel: string;
	value: string;
	detail: string;
	/** Part of the detail that cannot wait for a hover, where the detail is only a tooltip. */
	note?: string;
	valueColor?: string;
}

export interface HerdKpiSummary {
	metrics: readonly [HerdKpiSummaryItem, HerdKpiSummaryItem, HerdKpiSummaryItem, HerdKpiSummaryItem];
	unassigned: HerdKpiSummaryItem & { count: number };
}

const plural = (count: number, one: string, many: string) =>
	`${count.toLocaleString('es-AR')} ${count === 1 ? one : many}`;

/** Weighed over what, and the calves at foot apart: they are left out of the average. */
function averageDetail(kpis: HerdKpis): string {
	if (kpis.averageKg === null) return 'Sin pesajes';

	const adults = kpis.heads - kpis.calves;
	const weighed = `${kpis.weighedHeads.toLocaleString('es-AR')} de ${adults.toLocaleString('es-AR')} cab. pesadas`;

	if (kpis.calves === 0) return weighed;

	return kpis.calfAverageKg !== null
		? `${weighed} · al pie ${formatKg(kpis.calfAverageKg)}`
		: `${weighed} · al pie sin pesar`;
}

/** The running orders, and the females with bulls that nobody planned: they are not in the figure. */
function serviceDetail(kpis: HerdKpis): string {
	const parts = [
		...(kpis.serviceCodes.length > 0 ? [kpis.serviceCodes.join(', ')] : []),
		...(kpis.unplannedFemales > 0
			? [`${kpis.unplannedFemales.toLocaleString('es-AR')} con toros sin planificar`]
			: [])
	];

	return parts.length > 0 ? parts.join(' · ') : 'Ningún lote en servicio';
}

/** Shared KPI labels, values, and breakdowns for both HerdKpiStrip and compact header strips. */
export function buildHerdKpiSummary(batches: Batch[], unassignedCount: number): HerdKpiSummary {
	const kpis = computeHerdKpis(batches);

	return {
		metrics: [
			{
				id: 'heads',
				label: 'Cabezas',
				compactLabel: 'Cabezas',
				value: kpis.heads.toLocaleString('es-AR'),
				detail:
					kpis.calves > 0
						? `${plural(kpis.heads - kpis.calves, 'adulto', 'adultos')} + ${kpis.calves.toLocaleString('es-AR')} al pie · ${plural(kpis.stockedBatches, 'lote', 'lotes')}`
						: `en ${plural(kpis.stockedBatches, 'lote', 'lotes')}`
			},
			{
				id: 'activeBatches',
				label: 'Lotes activos',
				compactLabel: 'Lotes activos',
				value: kpis.activeBatches.toLocaleString('es-AR'),
				detail: plural(kpis.emptyBatches, 'vacío', 'vacíos')
			},
			{
				id: 'inService',
				label: 'En servicio',
				compactLabel: 'En servicio',
				value: kpis.serviceFemales > 0 ? plural(kpis.serviceFemales, 'hembra', 'hembras') : EMPTY_VALUE,
				valueColor: kpis.serviceFemales > 0 ? 'tone.progress.main' : undefined,
				detail: serviceDetail(kpis),
				note:
					kpis.unplannedFemales > 0
						? `${kpis.unplannedFemales.toLocaleString('es-AR')} sin planificar`
						: undefined
			},
			{
				id: 'averageWeight',
				label: kpis.calves > 0 ? 'Peso promedio adultos' : 'Peso promedio',
				compactLabel: kpis.calves > 0 ? 'Peso prom. adultos' : 'Peso promedio',
				value: formatKg(kpis.averageKg),
				detail: averageDetail(kpis)
			}
		],
		unassigned: {
			id: 'unassigned',
			label: 'Sin lote asignado',
			compactLabel: 'Sin lote',
			value: unassignedCount.toLocaleString('es-AR'),
			detail: unassignedCount > 0 ? 'Ver caravanas' : 'Todas en un lote',
			count: unassignedCount
		}
	};
}

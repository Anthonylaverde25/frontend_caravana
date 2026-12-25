import { format } from 'date-fns';
import type { TableColumn } from '@/components/data-table/SortableHeadRow';
import type { SlimKpi } from '@/components/data-table/SlimKpiStrip';
import type { SortValue, TableSort } from '@/components/data-table/tableSort';
import {
	computeGestationBatchStats,
	getDaysLeft,
	type GestationBatchGroup,
	type GestationBatchStats
} from '../gestationListUtils';

export type GestationSortKey = 'name' | 'activity' | 'total' | 'due' | 'imminent' | 'overdue' | 'risk';
export type GestationSort = TableSort<GestationSortKey>;

/** A batch with its figures, worked out once per render of the table. */
export interface GestationTableEntry {
	group: GestationBatchGroup;
	stats: GestationBatchStats;
}

export const GESTATION_COLUMNS: TableColumn<GestationSortKey>[] = [
	{ label: 'Lote', sortKey: 'name', firstDirection: 'asc' },
	{ label: 'Actividad', width: 112, sortKey: 'activity', firstDirection: 'asc' },
	{ label: 'Vientres gestantes', width: 160, sortKey: 'total', align: 'right' },
	{ label: 'Próximo parto', width: 134, sortKey: 'due', firstDirection: 'asc' },
	{ label: 'Faltan', width: 100, align: 'right' },
	{ label: 'A parir en 45 días', width: 158, sortKey: 'imminent', align: 'right' },
	{ label: 'Vencidos', width: 106, sortKey: 'overdue', align: 'right' },
	{ label: 'Alto riesgo', width: 116, sortKey: 'risk', align: 'right' },
	{ label: 'Próximo paso', width: 194 }
];

export const GESTATION_SORT_VALUES: Record<GestationSortKey, (entry: GestationTableEntry) => SortValue> = {
	name: ({ group }) => group.name,
	activity: ({ group }) => group.batch?.activity_name ?? null,
	total: ({ stats }) => stats.total,
	due: ({ stats }) => stats.earliestDueDate,
	imminent: ({ stats }) => stats.imminentCount,
	overdue: ({ stats }) => stats.overdueCount,
	risk: ({ stats }) => stats.highRiskCount
};

/** Days to the first birth of the batch. A date gone by is not a reported «vencido»: it only says it passed. */
export function daysToBirthLabel(dueDate: string | null): string | null {
	const left = getDaysLeft(dueDate);

	if (left === null || dueDate === null) return null;

	if (left > 0) return `${left} día${left === 1 ? '' : 's'}`;

	return dueDate.slice(0, 10) < format(new Date(), 'yyyy-MM-dd') ? 'Ya pasó' : 'Hoy';
}

/** The figures of GestationKpiCards in one line. */
export function gestationSlimKpis(groups: GestationBatchGroup[]): SlimKpi[] {
	const stats = computeGestationBatchStats(groups.flatMap((group) => group.caravans));
	const percent = (count: number) => `${Math.round((count / Math.max(1, stats.total)) * 100)} %`;
	const stages = [
		{ name: 'cabeza', count: stats.headCount },
		{ name: 'cuerpo', count: stats.bodyCount },
		{ name: 'cola', count: stats.tailCount },
		{ name: 'sin declarar', count: stats.unknownStageCount }
	].filter((stage) => stage.count > 0);
	const [first, ...others] = stages;

	return [
		{
			id: 'total',
			label: 'Vientres gestantes',
			value: stats.total.toLocaleString('es-AR'),
			detail: `en ${groups.length} lote${groups.length === 1 ? '' : 's'}`
		},
		{ id: 'imminent', label: 'Partos próximos', value: String(stats.imminentCount), detail: 'en 45 días o menos' },
		{ id: 'risk', label: 'Alto riesgo', value: String(stats.highRiskCount), detail: 'vaquillonas próximas a parir' },
		{
			id: 'stage',
			label: 'Estadio',
			value: first ? `${percent(first.count)} ${first.name}` : '—',
			detail: others.map((stage) => `${percent(stage.count)} ${stage.name}`).join(' · ') || undefined
		}
	];
}

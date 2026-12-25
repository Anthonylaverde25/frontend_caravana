import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import type { TableColumn } from '@/components/data-table/SortableHeadRow';
import type { SortValue, TableSort } from '@/components/data-table/tableSort';
import { trayTimeLabel } from '../../../utils/diagnosisTray';
import { formatDay } from '../../../utils/reproductiveVerdict';
import { getServiceOrderPhase } from '../../../utils/serviceOrderPhase';
import { computeServiceOrderTemporalStatus } from '../../../utils/serviceOrderTemporalStatus';
import { isNotStarted, queuePhaseOf } from '../../../utils/servicesQueue';
import { ratedPregnant } from '../../../utils/unplannedExposure';
import { pinnedColumnSx } from '../queue/pinnedColumnSx';

export type ServicesSortKey = 'code' | 'females' | 'start' | 'scanned' | 'pregnant';
export type ServicesSort = TableSort<ServicesSortKey>;

/** The day it started, or the one it is planned for. */
export const startDay = (order: ServiceOrder): string => order.actual_start_date || order.planned_start_date;

/** Bulls with the females today: none once they were withdrawn. */
export function bullsInService(order: ServiceOrder): number {
	if (order.male_details?.length) return order.male_details.filter((d) => d.status === 'ACTIVE').length;

	return order.active_male_caravan_ids?.length ?? order.male_caravan_ids.length;
}

/** Females with a tacto, a provisional empty included, over the ones of the order. */
export function scannedFemales(order: ServiceOrder): { scanned: number; total: number } {
	const summary = order.diagnosis_summary;
	return {
		scanned: (summary?.evaluated ?? 0) + (summary?.provisional_empty ?? 0),
		total: summary?.total ?? order.female_caravan_ids.length
	};
}

/** "4 · 67 %": the rate only when nobody is left to scan, or it would be read as the final one. */
export function pregnantLabel(order: ServiceOrder): string | null {
	const { scanned, total } = scannedFemales(order);

	if (scanned === 0) return null;

	const rate = order.diagnosis_summary?.partial_rate;
	const complete = scanned >= total && rate !== null && rate !== undefined;
	return complete ? `${ratedPregnant(order.diagnosis_summary)} · ${Math.round(rate)} %` : String(ratedPregnant(order.diagnosis_summary));
}

export interface TableDeadline {
	text: string;
	/** `muted`: nothing left to wait for. */
	tone: 'danger' | 'attention' | 'muted' | null;
}

const days = (count: number) => `${count} día${count === 1 ? '' : 's'}`;

/** The one date that matters today: when it starts, when the bulls leave or when she can be scanned. */
export function tableDeadline(order: ServiceOrder): TableDeadline {
	if (isNotStarted(order)) {
		const detail = getServiceOrderPhase(order).detail ?? '';
		const due = detail !== '' && !detail.startsWith('Inicio');
		return due ? { text: detail, tone: 'attention' } : { text: `Empieza el ${formatDay(startDay(order))}`, tone: null };
	}

	const temporal = computeServiceOrderTemporalStatus(order);
	const left = temporal.daysRemaining;

	if (temporal.isOverdue) {
		if (left === null || left > 0) return { text: 'Ventana cumplida', tone: 'danger' };

		return { text: left === 0 ? 'Vence hoy' : `Venció hace ${days(-left)}`, tone: 'danger' };
	}

	if (queuePhaseOf(order) === 'READY_TO_CLOSE') return { text: 'Todo tactado', tone: 'muted' };

	if (left !== null) {
		return { text: `${left === 1 ? 'Falta' : 'Faltan'} ${days(left)}`, tone: temporal.isClosingSoon ? 'attention' : null };
	}

	return { text: trayTimeLabel(order), tone: null };
}

export const SERVICES_SORT_VALUES: Record<ServicesSortKey, (order: ServiceOrder) => SortValue> = {
	code: (o) => o.code,
	females: (o) => o.female_caravan_ids.length,
	start: startDay,
	scanned: (o) => (isNotStarted(o) ? null : scannedFemales(o).scanned / Math.max(1, scannedFemales(o).total)),
	pregnant: (o) => (scannedFemales(o).scanned > 0 ? ratedPregnant(o.diagnosis_summary) : null)
};

/** In artificial insemination the bulls say nothing: that column counts the inseminated instead. */
export const servicesColumns = (isInsemination: boolean): TableColumn<ServicesSortKey>[] => [
	{ label: 'Orden', width: 124, sortKey: 'code', firstDirection: 'asc' },
	{ label: 'Lotes' },
	{ label: 'Estado', width: 150 },
	isInsemination
		? { label: 'Inseminadas', width: 104, align: 'right' }
		: { label: 'Toros', width: 62, align: 'right' },
	{ label: 'Vientres', width: 96, sortKey: 'females', align: 'right' },
	{ label: 'Inicio', width: 106, sortKey: 'start', firstDirection: 'asc' },
	{ label: 'Tactadas', width: 100, sortKey: 'scanned', align: 'right' },
	{ label: 'Preñadas', width: 100, sortKey: 'pregnant', align: 'right' },
	{ label: 'Plazo', width: 198 },
	{ label: 'Próximo paso', width: isInsemination ? 210 : 158, sx: pinnedColumnSx(3) }
];

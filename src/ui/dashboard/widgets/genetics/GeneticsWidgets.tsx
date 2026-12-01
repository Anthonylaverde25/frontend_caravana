import { useMemo } from 'react';
import { useInbreedingList } from '@/features/genetics/hooks';
import { AlertList, type AlertItem } from '../../components/primitives/AlertList';
import { HorizontalBarList } from '../../components/primitives/HorizontalBarList';
import { KpiCard } from '../../components/primitives/KpiCard';
import { StackedBar } from '../../components/primitives/StackedBar';
import { StatusPill } from '../../components/primitives/StatusPill';
import { WidgetCard } from '../../components/primitives/WidgetCard';
import { DASHBOARD_COLORS } from '../../theme/dashboardTokens';
import { formatPercent } from '../../theme/formatters';
import { WidgetRenderProps } from '../../types/dashboard.types';

/** Animals without confirmed father or with pending paternity over GET /api/genetics/inbreeding. */
export function PendingSiresKpiWidget({ instance }: WidgetRenderProps) {
	const { data, isLoading } = useInbreedingList({ in_herd_only: 1, per_page: 1 });
	const summary = data?.summary;
	const total = summary?.total ?? 0;
	const pendingPaternity = summary?.by_risk.PENDING_PATERNITY ?? 0;
	const unknownPedigree = summary?.by_risk.UNKNOWN ?? 0;
	const evaluated = summary?.known_f_count ?? 0;

	return (
		<KpiCard
			label={instance.title ?? 'Trazabilidad genealógica y paternidad'}
			status={
				<StatusPill
					tone={pendingPaternity > 0 ? 'warn' : 'ok'}
					label={isLoading ? 'Cargando...' : `${pendingPaternity} pat. pend.`}
				/>
			}
			value={String(pendingPaternity)}
			unit="paternidades pend."
			visual={
				<StackedBar
					segments={[
						{ label: 'Pat. pendiente', value: pendingPaternity, color: DASHBOARD_COLORS.ochre },
						{ label: 'Pedigrí insuf.', value: unknownPedigree, color: DASHBOARD_COLORS.neutral },
						{ label: 'Fx evaluable', value: evaluated, color: DASHBOARD_COLORS.accent },
					]}
				/>
			}
			context={
				total > 0
					? `Sobre ${total} animales en rodeo (${formatPercent((evaluated / total) * 100)} con Fx calculable)`
					: 'Sin animales registrados en rodeo'
			}
			footnote="Fuente: /api/genetics/inbreeding"
		/>
	);
}

const METHOD_COLORS = [DASHBOARD_COLORS.accent, DASHBOARD_COLORS.accentMid, DASHBOARD_COLORS.info];

/** Distribution of sire identification methods from active herd records in G1. */
export function SireMethodWidget({ instance }: WidgetRenderProps) {
	const { data } = useInbreedingList({ in_herd_only: 1, per_page: 200 });

	const { assigned, rows } = useMemo(() => {
		const items = data?.data ?? [];
		const counts = { operational: 0, phenotype: 0, lab_genetic: 0 };

		items.forEach((item) => {
			if (!item.father) return;
			const method = (item.sire_identification_method ?? 'operational').toLowerCase();
			if (method === 'phenotype') counts.phenotype++;
			else if (method === 'lab_genetic') counts.lab_genetic++;
			else counts.operational++;
		});

		return {
			assigned: counts.operational + counts.phenotype + counts.lab_genetic,
			rows: [
				{ label: 'Operativo / Servicio', value: counts.operational },
				{ label: 'Rasgos fenotípicos', value: counts.phenotype },
				{ label: 'Laboratorio genético', value: counts.lab_genetic },
			],
		};
	}, [data?.data]);

	return (
		<KpiCard
			label={instance.title ?? 'Cómo se identificó al padre'}
			value={String(assigned)}
			unit="con padre"
			visual={
				<StackedBar
					segments={rows.map((r, i) => ({
						label: r.label,
						value: r.value,
						color: METHOD_COLORS[i],
					}))}
				/>
			}
			context={
				data?.meta.total && data.meta.total > 200
					? `Muestra de ${data.data.length} sobre ${data.meta.total} animales activos`
					: 'Sobre animales activos en el rodeo'
			}
			footnote="Solo el laboratorio confirma paternidad genética"
		/>
	);
}

/** Offspring counts grouped by sire from active herd records in G1. */
export function ProgenyBySireWidget({ instance }: WidgetRenderProps) {
	const { data } = useInbreedingList({ in_herd_only: 1, per_page: 200 });

	const { rows, totalWithFather } = useMemo(() => {
		const counts = new Map<string, number>();
		(data?.data ?? []).forEach((item) => {
			if (!item.father) return;
			const label = item.father.identification ? `#${item.father.identification}` : item.father.label;
			counts.set(label, (counts.get(label) ?? 0) + 1);
		});

		const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
		const top = sorted.slice(0, 5).map(([label, value]) => ({ label, value, isRest: false }));
		const restSum = sorted.slice(5).reduce((acc, [, v]) => acc + v, 0);
		if (restSum > 0) {
			top.push({ label: `Otros ${sorted.length - 5} toros`, value: restSum, isRest: true });
		}

		return {
			rows: top,
			totalWithFather: sorted.reduce((acc, [, v]) => acc + v, 0),
		};
	}, [data?.data]);

	return (
		<WidgetCard
			title={instance.title ?? 'Crías por padre en el rodeo'}
			subtitle={`${totalWithFather} animales con padre registrado en la muestra actual.`}
			footnote="Fuente: /api/genetics/inbreeding"
		>
			<HorizontalBarList
				labelWidth={120}
				rows={rows.map((r) => ({
					label: r.label,
					value: r.value,
					color: r.isRest ? DASHBOARD_COLORS.neutral : DASHBOARD_COLORS.accent,
				}))}
			/>
		</WidgetCard>
	);
}

/** Real inbreeding risk distribution across the active herd via GET /api/genetics/inbreeding. */
export function InbreedingRiskDistributionWidget({ instance }: WidgetRenderProps) {
	const { data } = useInbreedingList({ in_herd_only: 1, per_page: 1 });
	const summary = data?.summary;
	const byRisk = summary?.by_risk;

	const rows = [
		{ label: 'Crítico (> 12.5%)', value: byRisk?.CRITICAL ?? 0, color: DASHBOARD_COLORS.danger },
		{ label: 'Alto (6.25% – 12.5%)', value: byRisk?.HIGH ?? 0, color: DASHBOARD_COLORS.ochre },
		{ label: 'Moderado (3.1% – 6.25%)', value: byRisk?.MODERATE ?? 0, color: DASHBOARD_COLORS.accentMid },
		{ label: 'Exogamia / Muy bajo', value: (byRisk?.NONE ?? 0) + (byRisk?.VERY_LOW ?? 0), color: DASHBOARD_COLORS.accent },
		{ label: 'Sin datos / Pendiente', value: (byRisk?.UNKNOWN ?? 0) + (byRisk?.PENDING_PATERNITY ?? 0), color: DASHBOARD_COLORS.neutral },
	];

	return (
		<WidgetCard
			title={instance.title ?? 'Distribución de riesgo de consanguinidad'}
			subtitle={`${summary?.total ?? 0} animales evaluados · Fx promedio: ${summary?.avg_f !== null && summary?.avg_f !== undefined ? `${summary.avg_f.toFixed(2)}%` : 'Sin datos'}`}
			footnote="Fuente: /api/genetics/inbreeding"
		>
			<HorizontalBarList labelWidth={155} rows={rows} />
		</WidgetCard>
	);
}

/** Genetics attention summary derived strictly from real G1 inbreeding summary counts. */
export function AttentionWidget({ instance }: WidgetRenderProps) {
	const { data } = useInbreedingList({ in_herd_only: 1, per_page: 1 });
	const byRisk = data?.summary.by_risk;

	const items: AlertItem[] = useMemo(() => {
		if (!byRisk) return [];
		const list: AlertItem[] = [];
		if (byRisk.CRITICAL > 0) {
			list.push({
				id: 'critical-fx',
				tone: 'bad',
				title: `${byRisk.CRITICAL} animal(es) con consanguinidad crítica (> 12.5%)`,
				detail: 'No retener para reproducción; evaluar apartado a Lote Reserva.',
				sourceLabel: 'Genética',
				href: '/gestation/pedigree',
			});
		}
		if (byRisk.HIGH > 0) {
			list.push({
				id: 'high-fx',
				tone: 'warn',
				title: `${byRisk.HIGH} animal(es) con consanguinidad alta (6.25% – 12.5%)`,
				detail: 'Planificar entores con toros exogámicos verificados.',
				sourceLabel: 'Genética',
				href: '/gestation/pedigree',
			});
		}
		if (byRisk.PENDING_PATERNITY > 0) {
			list.push({
				id: 'pending-paternity',
				tone: 'info',
				title: `${byRisk.PENDING_PATERNITY} cría(s) con paternidad pendiente`,
				detail: 'Confirmar padre para consolidar el cálculo exacto de Fx.',
				sourceLabel: 'Paternidad',
				href: '/gestation/paternity',
			});
		}
		return list;
	}, [byRisk]);

	return (
		<WidgetCard
			title={instance.title ?? 'Alertas genéticas del rodeo'}
			actions={<StatusPill tone={items.length > 0 ? 'warn' : 'ok'} label={String(items.length)} />}
			footnote="Orden: crítico → advertencia → pendiente"
		>
			{items.length > 0 ? (
				<AlertList items={items} />
			) : (
				<StatusPill tone="ok" label="Sin alertas de consanguinidad ni paternidad pendiente" />
			)}
		</WidgetCard>
	);
}

import { Box, CircularProgress, Typography } from '@mui/material';
import { WidgetRenderProps } from '../../types/dashboard.types';
import { KpiCard } from '../../components/primitives/KpiCard';
import { StatusPill } from '../../components/primitives/StatusPill';
import { StackedBar } from '../../components/primitives/StackedBar';
import { DASHBOARD_COLORS } from '../../theme/dashboardTokens';
import { formatNumber } from '../../theme/formatters';
import { useOperationalKpis } from '../../hooks/useOperationalKpis';

export function OperationalPendingKpiWidget({ instance }: WidgetRenderProps) {
	const { summary, categories, isLoading, isError } = useOperationalKpis();

	if (isLoading) {
		return (
			<KpiCard
				label={instance.title ?? 'Órdenes de trabajo'}
				status={<StatusPill tone="neutral" label="Sincronizando..." hideIcon />}
				value="—"
				unit="pendientes"
				visual={
					<Box sx={{ py: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
						<CircularProgress size={18} />
					</Box>
				}
				context="Consultando tareas de campo..."
			/>
		);
	}

	const totalPending = summary?.total_pending_documents ?? 0;

	if (isError || !categories) {
		return (
			<KpiCard
				label={instance.title ?? 'Órdenes de trabajo'}
				value="0"
				unit="pendientes"
				status={<StatusPill tone="neutral" label="Sin conexión" hideIcon />}
				context="No se pudieron sincronizar las órdenes"
			/>
		);
	}

	const entryPending = categories.entry_orders?.total_pending ?? 0;
	const birthPending = categories.birth_orders?.total_pending ?? 0;
	const transferPending = categories.transfer_orders?.total_pending ?? 0;
	const weaningPending = categories.weaning_orders?.total_pending ?? 0;

	const totalPlannedHeads =
		(categories.entry_orders?.total_planned_heads ?? 0) +
		(categories.birth_orders?.total_planned_heads ?? 0) +
		(categories.transfer_orders?.total_planned_heads ?? 0) +
		(categories.weaning_orders?.total_planned_heads ?? 0);

	const segments = [
		{ label: 'Entradas', value: entryPending, color: DASHBOARD_COLORS.accent },
		{ label: 'Traslados', value: transferPending, color: DASHBOARD_COLORS.info },
		{ label: 'Destetes', value: weaningPending, color: DASHBOARD_COLORS.neutralDark },
		{ label: 'Partos', value: birthPending, color: DASHBOARD_COLORS.ochre }
	].filter((s) => s.value > 0);

	const hasPending = totalPending > 0;

	return (
		<KpiCard
			label={instance.title ?? 'Órdenes de trabajo'}
			accentColor={hasPending ? DASHBOARD_COLORS.ochre : DASHBOARD_COLORS.accent}
			value={formatNumber(totalPending)}
			unit="pendientes"
			status={
				<StatusPill
					tone={hasPending ? (totalPending > 5 ? 'warn' : 'info') : 'ok'}
					label={hasPending ? `${formatNumber(totalPlannedHeads)} cab.` : 'Al día'}
					hideIcon
				/>
			}
			visual={totalPending > 0 ? <StackedBar height={3} showLegend={false} segments={segments} /> : null}
			context={
				<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
					<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
						<Typography component="span" sx={{ fontSize: '0.73rem', color: 'text.secondary' }}>
							Ing / Trasl.
						</Typography>
						<Typography component="span" sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'text.primary' }}>
							{entryPending + transferPending}
						</Typography>
					</Box>

					<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
						<Typography component="span" sx={{ fontSize: '0.73rem', color: 'text.secondary' }}>
							Dest / Part.
						</Typography>
						<Typography component="span" sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'text.primary' }}>
							{weaningPending + birthPending}
						</Typography>
					</Box>
				</Box>
			}
		/>
	);
}

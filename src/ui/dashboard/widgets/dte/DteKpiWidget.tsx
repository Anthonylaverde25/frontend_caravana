import { WidgetRenderProps } from '../../types/dashboard.types';
import { KpiCard } from '../../components/primitives/KpiCard';
import { StackedBar } from '../../components/primitives/StackedBar';
import { StatusPill } from '../../components/primitives/StatusPill';
import { DASHBOARD_COLORS } from '../../theme/dashboardTokens';
import { formatNumber } from '../../theme/formatters';
import { useDteMetrics } from './useDteMetrics';
import { CircularProgress, Box, Typography } from '@mui/material';

export function DteKpiWidget({ instance }: WidgetRenderProps) {
	const {
		totalDtes,
		inTransit,
		inIdentification,
		segmentsByHeads,
		isLoading,
		hasData
	} = useDteMetrics();

	if (isLoading) {
		return (
			<KpiCard
				label={instance.title ?? 'Hacienda en tránsito (DTe)'}
				value="—"
				unit="cabezas"
				visual={
					<Box sx={{ py: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
						<CircularProgress size={18} />
					</Box>
				}
				context="Cargando logística..."
			/>
		);
	}

	if (!hasData) {
		return (
			<KpiCard
				label={instance.title ?? 'Hacienda en tránsito (DTe)'}
				value="0"
				unit="cabezas"
				status={<StatusPill tone="neutral" label="Sin tropas" hideIcon />}
				context="Sin movimientos oficiales registrados."
			/>
		);
	}

	const hasTransit = inTransit.heads > 0;

	return (
		<KpiCard
			label={instance.title ?? 'Hacienda en tránsito (DTe)'}
			accentColor={hasTransit ? DASHBOARD_COLORS.info : DASHBOARD_COLORS.accent}
			value={formatNumber(inTransit.heads)}
			unit="cabezas"
			status={
				<StatusPill
					tone={hasTransit ? 'info' : 'ok'}
					label={hasTransit ? `${inTransit.dtes} en viaje` : 'Al día'}
					hideIcon
				/>
			}
			visual={<StackedBar segments={segmentsByHeads} height={3} showLegend={false} />}
			context={
				<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
					<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
						<Typography component="span" sx={{ fontSize: '0.73rem', color: 'text.secondary' }}>
							Guías
						</Typography>
						<Typography component="span" sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'text.primary' }}>
							{inTransit.dtes}
						</Typography>
						<Typography component="span" sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
							de {totalDtes}
						</Typography>
					</Box>

					<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
						<Typography component="span" sx={{ fontSize: '0.73rem', color: 'text.secondary' }}>
							Por ident.
						</Typography>
						<Typography
							component="span"
							sx={{
								fontSize: '0.75rem',
								fontWeight: 600,
								color: inIdentification.heads > 0 ? 'warning.main' : 'text.primary'
							}}
						>
							{formatNumber(inIdentification.heads)}
						</Typography>
					</Box>
				</Box>
			}
		/>
	);
}

export default DteKpiWidget;

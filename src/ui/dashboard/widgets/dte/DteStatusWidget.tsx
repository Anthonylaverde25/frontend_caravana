import { useState } from 'react';
import { Box, Typography, Button, ToggleButtonGroup, ToggleButton, CircularProgress } from '@mui/material';
import { useNavigate } from 'react-router';
import { WidgetRenderProps } from '../../types/dashboard.types';
import { WidgetCard } from '../../components/primitives/WidgetCard';
import { StackedBar } from '../../components/primitives/StackedBar';
import { DASHBOARD_COLORS } from '../../theme/dashboardTokens';
import { formatNumber } from '../../theme/formatters';
import { useDteMetrics } from './useDteMetrics';

type MetricMode = 'heads' | 'documents';

interface DteStageCell {
	key: string;
	label: string;
	color: string;
	heads: number;
	dtes: number;
	dteSuffix: string;
}

export function DteStatusWidget({ instance }: WidgetRenderProps) {
	const [mode, setMode] = useState<MetricMode>('heads');
	const {
		totalDtes,
		totalHeads,
		inTransit,
		inIdentification,
		completed,
		withIncidents,
		segmentsByHeads,
		segmentsByDtes,
		isLoading,
		hasData
	} = useDteMetrics();
	const navigate = useNavigate();

	const activeSegments = mode === 'heads' ? segmentsByHeads : segmentsByDtes;

	const actions = (
		<ToggleButtonGroup
			value={mode}
			exclusive
			onChange={(_, val) => val && setMode(val)}
			size="small"
			sx={{
				'& .MuiToggleButton-root': {
					py: 0.25,
					px: 1,
					fontSize: '0.72rem',
					textTransform: 'none',
					fontWeight: 600,
					borderRadius: '4px'
				}
			}}
		>
			<ToggleButton value="heads">Cabezas</ToggleButton>
			<ToggleButton value="documents">DTe</ToggleButton>
		</ToggleButtonGroup>
	);

	if (isLoading) {
		return (
			<WidgetCard
				title={instance.title ?? 'Control y Estado de DTe'}
				subtitle="Cargando información en vivo..."
			>
				<Box sx={{ py: 5, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
					<CircularProgress size={24} />
				</Box>
			</WidgetCard>
		);
	}

	if (!hasData) {
		return (
			<WidgetCard
				title={instance.title ?? 'Control y Estado de DTe'}
				subtitle="Contabilización de tropas en tránsito y documentos oficiales de SENASA"
			>
				<Box sx={{ py: 3.5, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
					<Typography variant="body2" color="text.secondary">
						No se registran DTe ni órdenes de ingreso activas en esta empresa.
					</Typography>
					<Button
						variant="outlined"
						size="small"
						onClick={() => navigate('/entry-orders')}
						sx={{ textTransform: 'none', borderRadius: '6px' }}
					>
						Registrar primer ingreso / Cargar DTe
					</Button>
				</Box>
			</WidgetCard>
		);
	}

	const denominator = mode === 'heads' ? totalHeads : totalDtes;
	const calcPct = (val: number) => (denominator > 0 ? `${Math.round((val / denominator) * 100)}%` : '0%');

	const stages: DteStageCell[] = [
		{
			key: 'transit',
			label: 'En tránsito',
			color: DASHBOARD_COLORS.info,
			heads: inTransit.heads,
			dtes: inTransit.dtes,
			dteSuffix: 'en viaje'
		},
		{
			key: 'identification',
			label: 'Por identificar',
			color: DASHBOARD_COLORS.ochre,
			heads: inIdentification.heads,
			dtes: inIdentification.dtes,
			dteSuffix: 'recibidos'
		},
		{
			key: 'completed',
			label: 'Completados',
			color: DASHBOARD_COLORS.accent,
			heads: completed.heads,
			dtes: completed.dtes,
			dteSuffix: 'conciliados'
		},
		{
			key: 'incidents',
			label: 'Con novedades',
			color: DASHBOARD_COLORS.danger,
			heads: withIncidents.heads,
			dtes: withIncidents.dtes,
			dteSuffix: 'observados'
		}
	];

	return (
		<WidgetCard
			title={instance.title ?? 'Control y Estado de DTe'}
			subtitle={`${formatNumber(totalDtes)} documentos oficiales · ${formatNumber(totalHeads)} cabezas declaradas`}
			actions={actions}
			flush
		>
			<Box sx={{ px: 2.25, py: 1.5 }}>
				<StackedBar
					segments={activeSegments}
					height={6}
					showLegend={false}
				/>
			</Box>

			<Box
				sx={{
					display: 'grid',
					gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
					borderTop: 1,
					borderColor: 'divider'
				}}
			>
				{stages.map((stage, idx) => {
					const primaryVal = mode === 'heads' ? stage.heads : stage.dtes;
					const isZero = primaryVal === 0;

					return (
						<Box
							key={stage.key}
							sx={{
								px: 2.25,
								py: 1.5,
								borderStyle: 'solid',
								borderWidth: 0,
								borderLeftWidth: {
									xs: idx % 2 === 1 ? 1 : 0,
									sm: idx > 0 ? 1 : 0
								},
								borderTopWidth: {
									xs: idx >= 2 ? 1 : 0,
									sm: 0
								},
								borderColor: (t) =>
									t.palette.mode === 'dark'
										? 'rgba(255,255,255,0.07)'
										: 'rgba(15,23,42,0.07)',
								bgcolor: (theme) =>
									isZero
										? theme.palette.mode === 'dark'
											? 'rgba(255,255,255,0.01)'
											: 'rgba(15,23,42,0.012)'
										: 'transparent'
							}}
						>
							<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 0.75 }}>
								<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.625, minWidth: 0 }}>
									<Box
										sx={{
											width: 7,
											height: 7,
											borderRadius: '1.5px',
											bgcolor: stage.color,
											opacity: isZero ? 0.45 : 1,
											flexShrink: 0
										}}
									/>
									<Typography
										noWrap
										sx={{ fontSize: '0.75rem', fontWeight: 600, color: isZero ? 'text.disabled' : 'text.secondary' }}
									>
										{stage.label}
									</Typography>
								</Box>
								<Typography
									sx={{
										fontSize: '0.72rem',
										fontWeight: 600,
										color: isZero ? 'text.disabled' : 'text.secondary',
										fontVariantNumeric: 'tabular-nums'
									}}
								>
									{calcPct(primaryVal)}
								</Typography>
							</Box>

							<Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5 }}>
								<Typography
									sx={{
										fontSize: '1.25rem',
										fontWeight: 700,
										lineHeight: 1.1,
										letterSpacing: '-0.02em',
										color: isZero ? 'text.disabled' : 'text.primary',
										fontVariantNumeric: 'tabular-nums'
									}}
								>
									{formatNumber(primaryVal)}
								</Typography>
								<Typography sx={{ fontSize: '0.73rem', color: isZero ? 'text.disabled' : 'text.secondary' }}>
									{mode === 'heads' ? 'cab.' : 'DTe'}
								</Typography>
							</Box>

							<Typography
								sx={{
									display: 'block',
									mt: 0.375,
									fontSize: '0.7rem',
									color: isZero ? 'text.disabled' : 'text.secondary',
									fontVariantNumeric: 'tabular-nums'
								}}
							>
								{mode === 'heads'
									? `${stage.dtes} DTe ${stage.dteSuffix}`
									: `${formatNumber(stage.heads)} cabezas`}
							</Typography>
						</Box>
					);
				})}
			</Box>
		</WidgetCard>
	);
}

export default DteStatusWidget;

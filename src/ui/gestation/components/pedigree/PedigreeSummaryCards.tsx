import { Box, Paper, Stack, Typography, alpha } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { PedigreeMetrics } from './usePedigreeData';

interface PedigreeSummaryCardsProps {
	metrics: PedigreeMetrics;
	isDark: boolean;
}

export default function PedigreeSummaryCards({ metrics, isDark }: PedigreeSummaryCardsProps) {
	const active = isDark ? '#60a5fa' : '#0a6ed1';
	const positive = isDark ? '#34d399' : '#107e3e';
	const warning = isDark ? '#fb923c' : '#e6600d';
	const danger = isDark ? '#f87171' : '#bb0000';
	const neutral = isDark ? '#94a3b8' : '#64748b';

	const avgVal = metrics.avg_f;
	const avgAlert = avgVal !== null && avgVal > 6.25;
	const hasAlerts = metrics.alert_count > 0;
	const tracedPct = metrics.total > 0 ? Math.round((metrics.with_lineage / metrics.total) * 100) : 0;

	const cards = [
		{
			id: 'total',
			label: 'Población Evaluada',
			value: String(metrics.total),
			icon: 'heroicons-outline:squares-2x2',
			accent: active,
			valueColor: 'text.primary',
			footer: `${metrics.known_f_count} con Fx calculable`,
			footerColor: 'text.secondary',
		},
		{
			id: 'lineage',
			label: 'Registro Genealógico',
			value: String(metrics.with_lineage),
			icon: 'heroicons-outline:document-text',
			accent: positive,
			valueColor: 'text.primary',
			footer: `${tracedPct}% con al menos un progenitor`,
			footerColor: positive,
		},
		{
			id: 'avg',
			label: 'Consanguinidad Prom. (Fx)',
			value: avgVal !== null ? `${avgVal.toFixed(2)}%` : 'Sin datos',
			icon: 'heroicons-outline:chart-bar',
			accent: avgVal === null ? neutral : avgAlert ? warning : active,
			valueColor: avgAlert ? warning : 'text.primary',
			footer: avgVal !== null ? `Promedio sobre ${metrics.known_f_count} animales evaluables` : 'Faltan progenitores para calcular Fx',
			footerColor: 'text.secondary',
		},
		{
			id: 'alert',
			label: 'Alertas Endogamia (≥ 3.1%)',
			value: String(metrics.alert_count),
			icon: 'heroicons-outline:exclamation-triangle',
			accent: hasAlerts ? danger : neutral,
			valueColor: hasAlerts ? danger : 'text.primary',
			footer: hasAlerts
				? `${metrics.by_risk.CRITICAL ?? 0} críticos · ${metrics.by_risk.HIGH ?? 0} altos · ${metrics.by_risk.MODERATE ?? 0} mod.`
				: 'Sin alertas de consanguinidad',
			footerColor: hasAlerts ? danger : 'text.secondary',
		},
	];

	return (
		<Box
			sx={{
				display: 'grid',
				gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
				gap: { xs: 1, sm: 2 },
			}}
		>
			{cards.map((card) => (
				<Paper
					key={card.id}
					elevation={0}
					sx={{
						p: { xs: 1.5, sm: 2.25 },
						borderRadius: '8px',
						border: '1px solid',
						borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0',
						bgcolor: isDark ? '#1e293b' : '#ffffff',
						boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
					}}
				>
					<Stack direction="row" justifyContent="space-between" alignItems="flex-start">
						<Box>
							<Typography
								variant="caption"
								sx={{
									color: 'text.secondary',
									fontWeight: 600,
									textTransform: 'uppercase',
									letterSpacing: '0.04em',
									fontSize: '0.68rem',
								}}
							>
								{card.label}
							</Typography>
							<Typography
								variant="h4"
								sx={{ fontWeight: 700, color: card.valueColor, mt: 0.5, letterSpacing: '-0.02em' }}
							>
								{card.value}
							</Typography>
						</Box>
						<Box
							sx={{
								p: 1,
								borderRadius: '6px',
								bgcolor: alpha(card.accent, isDark ? 0.14 : 0.1),
								color: card.accent,
								display: 'flex',
							}}
						>
							<FuseSvgIcon size={20}>{card.icon}</FuseSvgIcon>
						</Box>
					</Stack>
					<Typography
						variant="caption"
						sx={{ color: card.footerColor, fontWeight: 500, display: 'block', mt: 1 }}
					>
						{card.footer}
					</Typography>
				</Paper>
			))}
		</Box>
	);
}

import { useMemo } from 'react';
import ReactEcharts from 'echarts-for-react';
import { Box, Typography, useTheme } from '@mui/material';
import { HerdVolumeHierarchy } from '../types/herdGraph.types';
import { DASHBOARD_COLORS } from '../../../theme/dashboardTokens';
import { formatNumber, formatPercent } from '../../../theme/formatters';

interface HerdCompositionSankeyChartProps {
	hierarchy: HerdVolumeHierarchy;
	height?: number;
}

/**
 * Flow graph (Sankey): Rodeo Total -> Hembras / Machos -> Categories.
 * Shares the exact green/blue semantic palette of the unified composition bar chart.
 */
export function HerdCompositionSankeyChart({ hierarchy, height = 276 }: HerdCompositionSankeyChartProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';

	const textColor = isDark ? '#F1F5F9' : '#0F172A';
	const mutedColor = isDark ? '#94A3B8' : '#64748B';
	const tooltipBg = isDark ? '#1E293B' : '#FFFFFF';
	const tooltipBorder = isDark ? '#334155' : '#D8E0E8';

	const option = useMemo(() => {
		const rootLabel = `Rodeo (${formatNumber(hierarchy.totalHeads)})`;
		const femalesLabel = `Hembras (${formatNumber(hierarchy.females.heads)} · ${formatPercent(hierarchy.females.pctOfTotal, 1)})`;
		const malesLabel = `Machos (${formatNumber(hierarchy.males.heads)} · ${formatPercent(hierarchy.males.pctOfTotal, 1)})`;

		const nodes: { name: string; itemStyle: { color: string } }[] = [
			{ name: rootLabel, itemStyle: { color: isDark ? '#CBD5E1' : '#334155' } }
		];
		const links: { source: string; target: string; value: number; lineStyle: { color: string } }[] = [];

		if (hierarchy.females.heads > 0) {
			nodes.push({ name: femalesLabel, itemStyle: { color: DASHBOARD_COLORS.accent } });
			links.push({
				source: rootLabel,
				target: femalesLabel,
				value: hierarchy.females.heads,
				lineStyle: { color: 'rgba(21, 128, 61, 0.28)' }
			});

			hierarchy.females.categories.forEach((cat) => {
				const nodeName = `${cat.label} (H) · ${formatNumber(cat.heads)}`;
				nodes.push({ name: nodeName, itemStyle: { color: DASHBOARD_COLORS.accentMid } });
				links.push({
					source: femalesLabel,
					target: nodeName,
					value: cat.heads,
					lineStyle: { color: 'rgba(21, 128, 61, 0.20)' }
				});
			});
		}

		if (hierarchy.males.heads > 0) {
			nodes.push({ name: malesLabel, itemStyle: { color: DASHBOARD_COLORS.info } });
			links.push({
				source: rootLabel,
				target: malesLabel,
				value: hierarchy.males.heads,
				lineStyle: { color: 'rgba(37, 99, 235, 0.28)' }
			});

			hierarchy.males.categories.forEach((cat) => {
				const nodeName = `${cat.label} (M) · ${formatNumber(cat.heads)}`;
				nodes.push({ name: nodeName, itemStyle: { color: '#60A5FA' } });
				links.push({
					source: malesLabel,
					target: nodeName,
					value: cat.heads,
					lineStyle: { color: 'rgba(37, 99, 235, 0.20)' }
				});
			});
		}

		return {
			tooltip: {
				trigger: 'item',
				backgroundColor: tooltipBg,
				borderColor: tooltipBorder,
				borderWidth: 1,
				textStyle: { color: textColor, fontSize: 12 },
				formatter: (p: any) => {
					if (p.dataType === 'edge') {
						const pct = hierarchy.totalHeads > 0 ? (p.data.value / hierarchy.totalHeads) * 100 : 0;
						return `<div><strong>${formatNumber(p.data.value)} cabezas</strong> <span style="color:${mutedColor}">(${formatPercent(pct, 1)} del rodeo)</span></div>`;
					}
					return `<strong>${p.name}</strong>`;
				}
			},
			series: [
				{
					type: 'sankey',
					left: 8,
					right: 168,
					top: 8,
					bottom: 8,
					nodeWidth: 12,
					nodeGap: 10,
					draggable: false,
					emphasis: { focus: 'adjacency' },
					label: {
						color: textColor,
						fontSize: 11.5,
						fontWeight: 500
					},
					lineStyle: {
						curveness: 0.45
					},
					data: nodes,
					links
				}
			]
		};
	}, [hierarchy, isDark, textColor, mutedColor, tooltipBg, tooltipBorder]);

	if (hierarchy.totalHeads === 0) {
		return (
			<Box sx={{ py: 5, textAlign: 'center' }}>
				<Typography sx={{ fontSize: 'support', color: 'text.secondary' }}>
					No hay animales activos registrados para graficar el flujo.
				</Typography>
			</Box>
		);
	}

	return (
		<Box sx={{ width: '100%', height, minHeight: height }}>
			<ReactEcharts
				option={option}
				style={{ height: '100%', width: '100%' }}
				opts={{ renderer: 'svg' }}
				notMerge
				lazyUpdate
			/>
		</Box>
	);
}

export default HerdCompositionSankeyChart;

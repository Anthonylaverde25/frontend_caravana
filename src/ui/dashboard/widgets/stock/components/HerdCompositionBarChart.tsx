import { useMemo } from 'react';
import ReactEcharts from 'echarts-for-react';
import { Box, Typography, useTheme } from '@mui/material';
import { HerdVolumeHierarchy } from '../types/herdGraph.types';
import { DASHBOARD_COLORS } from '../../../theme/dashboardTokens';
import { formatNumber, formatPercent } from '../../../theme/formatters';
import { useIsPhone } from '@/hooks/useIsPhone';

interface HerdCompositionBarChartProps {
	hierarchy: HerdVolumeHierarchy;
	height?: number;
}

interface UnifiedCategoryBar {
	displayLabel: string;
	rawLabel: string;
	sex: 'H' | 'M';
	sexLabel: string;
	heads: number;
	pctOfSex: number;
	pctOfTotal: number;
	color: string;
}

/**
 * Unified single-scale column chart showing all female (green) and male (steel blue)
 * herd categories together, with a subtle divider separating both sex groups.
 */
export function HerdCompositionBarChart({ hierarchy, height = 250 }: HerdCompositionBarChartProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const isPhone = useIsPhone();

	const textColor = isDark ? '#F1F5F9' : '#0F172A';
	const mutedColor = isDark ? '#94A3B8' : '#64748B';
	const gridColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)';
	const axisColor = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.12)';
	const tooltipBg = isDark ? '#1E293B' : '#FFFFFF';
	const tooltipBorder = isDark ? '#334155' : '#D8E0E8';

	const items = useMemo<UnifiedCategoryBar[]>(() => {
		const femaleLabels = new Set(hierarchy.females.categories.map((c) => c.label.toLowerCase()));
		const maleLabels = new Set(hierarchy.males.categories.map((c) => c.label.toLowerCase()));

		const females: UnifiedCategoryBar[] = hierarchy.females.categories.map((c) => {
			const duplicate = maleLabels.has(c.label.toLowerCase());
			return {
				displayLabel: duplicate ? `${c.label} (H)` : c.label,
				rawLabel: c.label,
				sex: 'H',
				sexLabel: 'Hembras',
				heads: c.heads,
				pctOfSex: c.pctOfSex,
				pctOfTotal: c.pctOfTotal,
				color: DASHBOARD_COLORS.accent
			};
		});

		const males: UnifiedCategoryBar[] = hierarchy.males.categories.map((c) => {
			const duplicate = femaleLabels.has(c.label.toLowerCase());
			return {
				displayLabel: duplicate ? `${c.label} (M)` : c.label,
				rawLabel: c.label,
				sex: 'M',
				sexLabel: 'Machos',
				heads: c.heads,
				pctOfSex: c.pctOfSex,
				pctOfTotal: c.pctOfTotal,
				color: DASHBOARD_COLORS.info
			};
		});

		return [...females, ...males];
	}, [hierarchy]);

	const option = useMemo(() => {
		return {
			animationDuration: 450,
			tooltip: {
				trigger: 'axis',
				axisPointer: {
					type: 'shadow',
					shadowStyle: {
						color: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.03)'
					}
				},
				backgroundColor: tooltipBg,
				borderColor: tooltipBorder,
				borderWidth: 1,
				padding: [10, 14],
				extraCssText: 'box-shadow: 0 4px 16px rgba(15,23,42,0.08); border-radius: 6px;',
				formatter: (params: any) => {
					if (!params?.length) return '';
					const item = items[params[0].dataIndex];
					if (!item) return '';

					return `
						<div style="font-family: inherit; min-width: 175px;">
							<div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:4px;">
								<span style="font-size:12.5px; font-weight:700; color:${textColor};">${item.rawLabel}</span>
								<span style="font-size:10.5px; font-weight:600; color:${item.color};">${item.sexLabel}</span>
							</div>
							<div style="font-size:17px; font-weight:700; color:${textColor}; font-variant-numeric:tabular-nums;">
								${formatNumber(item.heads)} <span style="font-size:11.5px; font-weight:500; color:${mutedColor};">cabezas</span>
							</div>
							<div style="margin-top:6px; padding-top:6px; border-top:1px solid ${gridColor}; font-size:11px; color:${mutedColor}; line-height:1.55;">
								<div>En ${item.sexLabel}: <strong style="color:${textColor};">${formatPercent(item.pctOfSex, 1)}</strong></div>
								<div>Del rodeo general: <strong style="color:${textColor};">${formatPercent(item.pctOfTotal, 1)}</strong></div>
							</div>
						</div>
					`;
				}
			},
			grid: {
				top: 28,
				left: 40,
				right: 16,
				bottom: isPhone ? 66 : items.length > 7 ? 38 : 30,
				containLabel: false
			},
			xAxis: {
				type: 'category',
				data: items.map((i) => i.displayLabel),
				axisLine: { lineStyle: { color: axisColor } },
				axisTick: { show: false },
				axisLabel: {
					color: textColor,
					fontSize: 11,
					fontWeight: 500,
					interval: 0,
					// The names do not fit side by side on a phone.
					rotate: isPhone ? 45 : 0,
					overflow: 'truncate',
					width: 96
				}
			},
			yAxis: {
				type: 'value',
				splitNumber: 4,
				splitLine: { lineStyle: { color: gridColor, type: 'dashed' } },
				axisLabel: {
					color: mutedColor,
					fontSize: 10.5,
					formatter: (val: number) => formatNumber(val)
				}
			},
			series: [
				{
					name: 'Cabezas',
					type: 'bar',
					barMaxWidth: 40,
					data: items.map((item) => ({
						value: item.heads,
						itemStyle: {
							color: item.color,
							borderRadius: [3, 3, 0, 0]
						}
					})),
					label: {
						show: true,
						position: 'top',
						formatter: (p: any) => formatNumber(p.value),
						color: textColor,
						fontSize: 11.5,
						fontWeight: 700,
						distance: 6
					}
				}
			]
		};
	}, [items, isDark, isPhone, textColor, mutedColor, gridColor, axisColor, tooltipBg, tooltipBorder]);

	if (items.length === 0) {
		return (
			<Box sx={{ py: 5, textAlign: 'center' }}>
				<Typography sx={{ fontSize: '0.84rem', color: 'text.secondary' }}>
					No hay animales activos registrados para graficar existencias.
				</Typography>
			</Box>
		);
	}

	return (
		<Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, flexWrap: 'wrap', px: 0.5 }}>
				<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
					<Box sx={{ width: 9, height: 9, borderRadius: '2px', bgcolor: DASHBOARD_COLORS.accent }} />
					<Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}>
						Hembras{' '}
						<Box component="span" sx={{ fontWeight: 500, color: 'text.secondary' }}>
							{formatNumber(hierarchy.females.heads)} ({formatPercent(hierarchy.females.pctOfTotal, 1)})
						</Box>
					</Typography>
				</Box>

				<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
					<Box sx={{ width: 9, height: 9, borderRadius: '2px', bgcolor: DASHBOARD_COLORS.info }} />
					<Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}>
						Machos{' '}
						<Box component="span" sx={{ fontWeight: 500, color: 'text.secondary' }}>
							{formatNumber(hierarchy.males.heads)} ({formatPercent(hierarchy.males.pctOfTotal, 1)})
						</Box>
					</Typography>
				</Box>
			</Box>

			<Box sx={{ width: '100%', height, minHeight: height }}>
				<ReactEcharts
					option={option}
					style={{ height: '100%', width: '100%' }}
					opts={{ renderer: 'svg' }}
					notMerge
					lazyUpdate
				/>
			</Box>
		</Box>
	);
}

export default HerdCompositionBarChart;

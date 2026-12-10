import { useMemo } from 'react';
import ReactEcharts from 'echarts-for-react';
import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { CategoryConsumptionRow } from '@/core/stock/domain/entities/StockAccountingSummary';
import { formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import { getAccountingPalette } from './accountingPalette';

interface AccountingCategoriesChartProps {
	rows: CategoryConsumptionRow[];
}

interface ChartCategory {
	name: string;
	productive: number;
	general: number;
	total: number;
	documentsCount: number;
}

function toNumber(raw: string): number {
	const n = Number(raw);
	return Number.isFinite(n) ? n : 0;
}

function formatCompactArs(value: number): string {
	const abs = Math.abs(value);
	if (abs === 0) return '$ 0';
	if (abs >= 1_000_000) return `$ ${(abs / 1_000_000).toLocaleString('es-AR', { maximumFractionDigits: 1 })}M`;
	if (abs >= 1_000) return `$ ${(abs / 1_000).toLocaleString('es-AR', { maximumFractionDigits: 0 })}k`;
	return `$ ${abs.toLocaleString('es-AR', { maximumFractionDigits: 0 })}`;
}

function escapeHtml(text: string): string {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Horizontal stacked bar chart: supply categories sorted by total cost, split between
 * direct livestock consumption (Lotes / IA) and general usage (Uso general).
 */
export default function AccountingCategoriesChart({ rows }: AccountingCategoriesChartProps) {
	const theme = useTheme();
	const palette = getAccountingPalette(theme);
	const isDark = theme.palette.mode === 'dark';

	const textColor = isDark ? '#F1F5F9' : '#0F172A';
	const mutedColor = isDark ? '#94A3B8' : '#64748B';
	const gridColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)';
	const axisColor = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.12)';
	const tooltipBg = isDark ? '#1E293B' : '#FFFFFF';
	const tooltipBorder = isDark ? '#334155' : '#D8E0E8';

	// Reverse order so the highest category sits at the top of the horizontal bar chart.
	const items = useMemo<ChartCategory[]>(() => {
		return [...rows]
			.map((r) => ({
				name: r.categoryName,
				productive: toNumber(r.productiveCost),
				general: toNumber(r.generalCost),
				total: toNumber(r.totalCost),
				documentsCount: r.documentsCount
			}))
			.sort((a, b) => a.total - b.total);
	}, [rows]);

	const grandTotal = useMemo(() => items.reduce((s, r) => s + r.total, 0), [items]);
	const totalProd = useMemo(() => items.reduce((s, r) => s + r.productive, 0), [items]);
	const totalGen = useMemo(() => items.reduce((s, r) => s + r.general, 0), [items]);

	const prodPct = grandTotal > 0 ? Math.round((totalProd / grandTotal) * 100) : 0;
	const genPct = grandTotal > 0 ? 100 - prodPct : 0;

	const option = useMemo(() => {
		return {
			animationDuration: 380,
			tooltip: {
				trigger: 'axis',
				axisPointer: {
					type: 'shadow',
					shadowStyle: { color: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.03)' }
				},
				backgroundColor: tooltipBg,
				borderColor: tooltipBorder,
				borderWidth: 1,
				padding: [10, 14],
				extraCssText: 'box-shadow: 0 4px 16px rgba(15,23,42,0.08); border-radius: 6px;',
				formatter: (params: any) => {
					const idx = params?.[0]?.dataIndex;
					const row = typeof idx === 'number' ? items[idx] : undefined;
					if (!row) return '';
					const shareOfAll = grandTotal > 0 ? Math.round((row.total / grandTotal) * 100) : 0;
					const rowProdPct = row.total > 0 ? Math.round((row.productive / row.total) * 100) : 0;
					const rowGenPct = row.total > 0 ? 100 - rowProdPct : 0;

					return `
						<div style="font-family: inherit; min-width: 195px;">
							<div style="display:flex; justify-content:space-between; align-items:baseline; gap:10px; margin-bottom:2px;">
								<span style="font-size:12px; font-weight:700; color:${textColor};">${escapeHtml(row.name)}</span>
								<span style="font-size:10.5px; color:${mutedColor};">${row.documentsCount} ${row.documentsCount === 1 ? 'mov.' : 'movs.'} · ${shareOfAll}%</span>
							</div>
							<div style="font-size:15px; font-weight:700; color:${textColor}; font-variant-numeric:tabular-nums;">
								${formatMoney(row.total.toFixed(2))}
							</div>
							<div style="margin-top:6px; padding-top:6px; border-top:1px solid ${gridColor}; font-size:11px; color:${mutedColor}; line-height:1.6;">
								<div style="display:flex; justify-content:space-between; gap:12px;">
									<span><span style="display:inline-block; width:7px; height:7px; border-radius:2px; background:${palette.inbound.accent}; margin-right:5px;"></span>Lotes / IA (${rowProdPct}%)</span>
									<strong style="color:${textColor}; font-variant-numeric:tabular-nums;">${formatMoney(row.productive.toFixed(2))}</strong>
								</div>
								<div style="display:flex; justify-content:space-between; gap:12px;">
									<span><span style="display:inline-block; width:7px; height:7px; border-radius:2px; background:${palette.adjustment.accent}; margin-right:5px;"></span>Uso general (${rowGenPct}%)</span>
									<strong style="color:${textColor}; font-variant-numeric:tabular-nums;">${formatMoney(row.general.toFixed(2))}</strong>
								</div>
							</div>
						</div>
					`;
				}
			},
			grid: { top: 10, left: 6, right: 62, bottom: 24, containLabel: true },
			xAxis: {
				type: 'value',
				splitNumber: 3,
				splitLine: { lineStyle: { color: gridColor, type: 'dashed' } },
				axisLabel: {
					color: mutedColor,
					fontSize: 10,
					formatter: (val: number) => formatCompactArs(val)
				}
			},
			yAxis: {
				type: 'category',
				data: items.map((i) => i.name),
				axisLine: { lineStyle: { color: axisColor } },
				axisTick: { show: false },
				axisLabel: {
					color: textColor,
					fontSize: 11,
					fontWeight: 500,
					width: 84,
					overflow: 'truncate'
				}
			},
			series: [
				{
					name: 'Lotes / IA',
					type: 'bar',
					stack: 'consumption',
					barMaxWidth: 26,
					data: items.map((i) => ({
						value: i.productive,
						itemStyle: { color: palette.inbound.accent, borderRadius: i.general > 0 ? [0, 0, 0, 0] : [0, 3, 3, 0] }
					}))
				},
				{
					name: 'Uso general',
					type: 'bar',
					stack: 'consumption',
					barMaxWidth: 26,
					itemStyle: { color: palette.adjustment.accent, borderRadius: [0, 3, 3, 0] },
					data: items.map((i) => i.general)
				},
				{
					name: 'Total',
					type: 'bar',
					stack: 'consumption',
					silent: true,
					barMaxWidth: 26,
					itemStyle: { color: 'transparent' },
					data: items.map(() => 0),
					label: {
						show: true,
						position: 'right',
						distance: 6,
						fontSize: 10.5,
						fontWeight: 700,
						color: textColor,
						formatter: (p: any) => {
							const row = items[p.dataIndex];
							return row ? formatCompactArs(row.total) : '';
						}
					}
				}
			]
		};
	}, [items, grandTotal, palette, isDark, textColor, mutedColor, gridColor, axisColor, tooltipBg, tooltipBorder]);

	if (items.length === 0) {
		return (
			<Box sx={{ border: 1, borderColor: 'divider', borderRadius: '4px', bgcolor: 'background.paper', py: 5, textAlign: 'center' }}>
				<Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
					Sin consumos registrados en este período.
				</Typography>
			</Box>
		);
	}

	const chartHeight = Math.max(265, items.length * 52 + 44);

	return (
		<Box sx={{ border: 1, borderColor: 'divider', borderRadius: '4px', bgcolor: 'background.paper', p: 1.75 }}>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 1 }}>
				<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6 }}>
					<Box sx={{ width: 8, height: 8, borderRadius: '2px', bgcolor: palette.inbound.accent }} />
					<Typography sx={{ fontSize: '0.72rem', fontWeight: 600, color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}>
						Lotes / IA{' '}
						<Box component="span" sx={{ fontWeight: 500, color: 'text.secondary' }}>
							({prodPct}%)
						</Box>
					</Typography>
				</Box>
				<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6 }}>
					<Box sx={{ width: 8, height: 8, borderRadius: '2px', bgcolor: palette.adjustment.accent }} />
					<Typography sx={{ fontSize: '0.72rem', fontWeight: 600, color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}>
						Uso general{' '}
						<Box component="span" sx={{ fontWeight: 500, color: 'text.secondary' }}>
							({genPct}%)
						</Box>
					</Typography>
				</Box>
			</Box>

			<Box sx={{ width: '100%', height: chartHeight }}>
				<ReactEcharts option={option} style={{ height: '100%', width: '100%' }} opts={{ renderer: 'svg' }} notMerge lazyUpdate />
			</Box>
		</Box>
	);
}

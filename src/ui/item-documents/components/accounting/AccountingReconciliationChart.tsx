import { useMemo } from 'react';
import ReactEcharts from 'echarts-for-react';
import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { StockAccountingBucket, StockAccountingSummary } from '@/core/stock/domain/entities/StockAccountingSummary';
import { formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import { getAccountingPalette } from './accountingPalette';

interface AccountingReconciliationChartProps {
	reconciliation: StockAccountingSummary['reconciliation'];
}

interface WaterfallStep {
	label: string;
	fullTitle: string;
	rawValue: number;
	displaySign: '' | '+' | '−';
	base: number;
	barHeight: number;
	color: string;
	buckets: StockAccountingBucket[];
}

function toNumber(raw: string): number {
	const n = Number(raw);
	return Number.isFinite(n) ? n : 0;
}

function formatCompactArs(value: number, sign: '' | '+' | '−' = ''): string {
	const abs = Math.abs(value);
	const resolvedSign = sign || (value < 0 ? '−' : '');
	if (abs === 0) return '$ 0';
	if (abs >= 1_000_000) {
		const m = (abs / 1_000_000).toLocaleString('es-AR', { maximumFractionDigits: 1 });
		return `${resolvedSign}$ ${m}M`;
	}
	if (abs >= 1_000) {
		const k = (abs / 1_000).toLocaleString('es-AR', { maximumFractionDigits: 0 });
		return `${resolvedSign}$ ${k}k`;
	}
	return `${resolvedSign}$ ${abs.toLocaleString('es-AR', { maximumFractionDigits: 0 })}`;
}

function escapeHtml(text: string): string {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Waterfall (bridge) bar chart: Saldo inicial -> Entradas (+) -> Salidas (−) -> Ajustes (±) -> Saldo final.
 */
export default function AccountingReconciliationChart({ reconciliation }: AccountingReconciliationChartProps) {
	const theme = useTheme();
	const palette = getAccountingPalette(theme);
	const isDark = theme.palette.mode === 'dark';

	const textColor = isDark ? '#F1F5F9' : '#0F172A';
	const mutedColor = isDark ? '#94A3B8' : '#64748B';
	const gridColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)';
	const axisColor = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.12)';
	const tooltipBg = isDark ? '#1E293B' : '#FFFFFF';
	const tooltipBorder = isDark ? '#334155' : '#D8E0E8';

	const steps = useMemo<WaterfallStep[]>(() => {
		const opening = toNumber(reconciliation.openingValue);
		const entries = toNumber(reconciliation.totalEntries);
		const exits = toNumber(reconciliation.totalExits);
		const adjustments = toNumber(reconciliation.totalAdjustments);
		const closing = toNumber(reconciliation.closingValue);

		const afterEntries = opening + entries;
		const afterExits = afterEntries - exits;
		const afterAdj = afterExits + adjustments;

		const activeOnly = (list: StockAccountingBucket[]) =>
			list.filter((b) => b.documentsCount > 0 || Math.abs(toNumber(b.amount)) > 0);

		return [
			{
				label: 'Inicial',
				fullTitle: 'Saldo inicial',
				rawValue: opening,
				displaySign: '',
				base: Math.min(0, opening),
				barHeight: Math.abs(opening),
				color: palette.neutral.accent,
				buckets: []
			},
			{
				label: 'Entradas',
				fullTitle: 'Entradas (+)',
				rawValue: entries,
				displaySign: entries > 0 ? '+' : '',
				base: Math.min(opening, afterEntries),
				barHeight: Math.abs(entries),
				color: palette.inbound.accent,
				buckets: activeOnly(reconciliation.entries)
			},
			{
				label: 'Salidas',
				fullTitle: 'Salidas (−)',
				rawValue: exits,
				displaySign: exits > 0 ? '−' : '',
				base: Math.min(afterEntries, afterExits),
				barHeight: Math.abs(exits),
				color: palette.outbound.accent,
				buckets: activeOnly(reconciliation.exits)
			},
			{
				label: 'Ajustes',
				fullTitle: 'Ajustes de valor (±)',
				rawValue: adjustments,
				displaySign: adjustments > 0 ? '+' : adjustments < 0 ? '−' : '',
				base: Math.min(afterExits, afterAdj),
				barHeight: Math.abs(adjustments),
				color: palette.adjustment.accent,
				buckets: activeOnly(reconciliation.adjustments)
			},
			{
				label: 'Final',
				fullTitle: 'Saldo final del período',
				rawValue: closing,
				displaySign: '',
				base: Math.min(0, closing),
				barHeight: Math.abs(closing),
				color: palette.closing.accent,
				buckets: []
			}
		];
	}, [reconciliation, palette]);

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
					const step = typeof idx === 'number' ? steps[idx] : undefined;
					if (!step) return '';

					const formatted =
						step.displaySign === '−'
							? `− ${formatMoney(Math.abs(step.rawValue).toFixed(2))}`
							: step.displaySign === '+'
								? `+ ${formatMoney(Math.abs(step.rawValue).toFixed(2))}`
								: formatMoney(step.rawValue.toFixed(2));

					const breakdownHtml =
						step.buckets.length > 0
							? `<div style="margin-top:6px; padding-top:6px; border-top:1px solid ${gridColor}; font-size:11px; color:${mutedColor}; line-height:1.55;">
								${step.buckets
									.slice(0, 5)
									.map(
										(b) =>
											`<div style="display:flex; justify-content:space-between; gap:14px;">
												<span>${escapeHtml(b.label)}</span>
												<strong style="color:${textColor}; font-variant-numeric:tabular-nums;">${formatMoney(b.amount)}</strong>
											</div>`
									)
									.join('')}
							</div>`
							: '';

					return `
						<div style="font-family: inherit; min-width: 190px;">
							<div style="font-size:11.5px; font-weight:600; color:${mutedColor}; margin-bottom:2px;">${step.fullTitle}</div>
							<div style="font-size:15px; font-weight:700; color:${step.color}; font-variant-numeric:tabular-nums;">${formatted}</div>
							${breakdownHtml}
						</div>
					`;
				}
			},
			grid: { top: 32, left: 10, right: 12, bottom: 26, containLabel: true },
			xAxis: {
				type: 'category',
				data: steps.map((s) => s.label),
				axisLine: { lineStyle: { color: axisColor } },
				axisTick: { show: false },
				axisLabel: { color: textColor, fontSize: 11, fontWeight: 500, interval: 0 }
			},
			yAxis: {
				type: 'value',
				splitNumber: 4,
				splitLine: { lineStyle: { color: gridColor, type: 'dashed' } },
				axisLabel: {
					color: mutedColor,
					fontSize: 10,
					formatter: (val: number) => formatCompactArs(val)
				}
			},
			series: [
				{
					name: 'Base',
					type: 'bar',
					stack: 'bridge',
					silent: true,
					itemStyle: { borderColor: 'transparent', color: 'transparent' },
					emphasis: { itemStyle: { borderColor: 'transparent', color: 'transparent' } },
					data: steps.map((s) => s.base)
				},
				{
					name: 'Variación',
					type: 'bar',
					stack: 'bridge',
					barMaxWidth: 38,
					barMinHeight: 4,
					data: steps.map((s) => ({
						value: s.barHeight,
						itemStyle: { color: s.color, borderRadius: [3, 3, 2, 2] }
					})),
					label: {
						show: true,
						position: 'top',
						distance: 6,
						fontSize: 10.5,
						fontWeight: 700,
						color: textColor,
						formatter: (p: any) => {
							const step = steps[p.dataIndex];
							return step ? formatCompactArs(step.rawValue, step.displaySign) : '';
						}
					}
				}
			]
		};
	}, [steps, isDark, textColor, mutedColor, gridColor, axisColor, tooltipBg, tooltipBorder]);

	const legendItems = [
		{ label: 'Entradas', color: palette.inbound.accent },
		{ label: 'Salidas', color: palette.outbound.accent },
		{ label: 'Ajustes', color: palette.adjustment.accent },
		{ label: 'Saldo final', color: palette.closing.accent }
	];

	return (
		<Box sx={{ border: 1, borderColor: 'divider', borderRadius: '4px', bgcolor: 'background.paper', p: 1.75 }}>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75, flexWrap: 'wrap', mb: 0.75 }}>
				{legendItems.map((item) => (
					<Box key={item.label} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6 }}>
						<Box sx={{ width: 8, height: 8, borderRadius: '2px', bgcolor: item.color }} />
						<Typography sx={{ fontSize: '0.72rem', fontWeight: 500, color: 'text.secondary' }}>{item.label}</Typography>
					</Box>
				))}
			</Box>

			<Box sx={{ width: '100%', height: 265 }}>
				<ReactEcharts option={option} style={{ height: '100%', width: '100%' }} opts={{ renderer: 'svg' }} notMerge lazyUpdate />
			</Box>
		</Box>
	);
}

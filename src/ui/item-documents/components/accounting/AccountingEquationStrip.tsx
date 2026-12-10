import { Box, Tooltip, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { StockAccountingSummary } from '@/core/stock/domain/entities/StockAccountingSummary';
import { formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import { dec, isZero, round } from '@/core/stock/domain/rules/decimal';
import { getAccountingPalette } from './accountingPalette';

interface AccountingEquationStripProps {
	reconciliation: StockAccountingSummary['reconciliation'];
}

/**
 * Hairline-divided figure row mirroring HerdBatchKpiRow:
 * one sheet, no card boxes—just crisp vertical hairlines and refined accounting typography.
 */
export default function AccountingEquationStrip({ reconciliation }: AccountingEquationStripProps) {
	const theme = useTheme();
	const palette = getAccountingPalette(theme);
	const diffDec = dec(reconciliation.materializedDiff);
	const hasDiff = diffDec !== null && !isZero(round(diffDec, 2));
	const adjDec = dec(reconciliation.totalAdjustments);
	const adjPrefix = adjDec !== null && adjDec > 0n ? '+ ' : '';

	const closingHint =
		reconciliation.materializedValue === null
			? 'al cierre del período'
			: hasDiff
				? `dif. vs depósito: ${formatMoney(reconciliation.materializedDiff)}`
				: '✓ cuadra con depósitos';

	const figures = [
		{
			label: 'Saldo inicial',
			value: formatMoney(reconciliation.openingValue),
			hint: 'al inicio del período',
			color: 'text.primary',
			hintColor: 'text.secondary',
			tooltip: 'Valuación del stock al comenzar el período elegido.'
		},
		{
			label: 'Entradas (+)',
			value: formatMoney(reconciliation.totalEntries),
			hint: 'stock ingresado',
			color: palette.inbound.accent,
			hintColor: 'text.secondary',
			tooltip: 'Compras facturadas, remitos valorizados, stock inicial, ingresos de semen y sobrantes.'
		},
		{
			label: 'Salidas (−)',
			value: formatMoney(reconciliation.totalExits),
			hint: 'consumos y bajas',
			color: palette.outbound.accent,
			hintColor: 'text.secondary',
			tooltip: 'Consumos productivos, uso general, devoluciones a proveedores y faltantes.'
		},
		{
			label: 'Ajustes (±)',
			value: `${adjPrefix}${formatMoney(reconciliation.totalAdjustments)}`,
			hint: 'valorizaciones y NC precio',
			color: palette.adjustment.accent,
			hintColor: 'text.secondary',
			tooltip: 'Valorizaciones de remitos, notas de crédito de solo precio y anulaciones de períodos previos.'
		},
		{
			label: 'Saldo final',
			value: formatMoney(reconciliation.closingValue),
			hint: closingHint,
			color: 'text.primary',
			hintColor: hasDiff ? theme.palette.warning.dark : palette.inbound.accent,
			tooltip: 'Saldo inicial + Entradas − Salidas ± Ajustes de valor.'
		}
	];

	return (
		<Box sx={{ px: { xs: 2, xl: 2.5 }, py: 2.25 }}>
			{/* Clip hides the left hairline of whichever figure starts a line (mirrors HerdBatchKpiRow). */}
			<Box sx={{ overflow: 'hidden' }}>
				<Box
					component="dl"
					sx={{
						m: 0,
						ml: '-17px',
						display: 'grid',
						gridTemplateColumns: 'repeat(auto-fit, minmax(min(156px, 100%), 1fr))',
						rowGap: 2
					}}
				>
					{figures.map((f) => (
						<Tooltip key={f.label} title={f.tooltip} placement="top-start">
							<Box sx={{ pl: 2, pr: 1.5, borderLeft: 1, borderColor: 'divider', minWidth: 0 }}>
								<Typography component="dt" sx={{ fontSize: '0.73rem', color: 'text.secondary' }}>
									{f.label}
								</Typography>
								<Typography
									component="dd"
									sx={{
										m: 0,
										mt: 0.25,
										fontSize: '1.02rem',
										lineHeight: 1.25,
										fontWeight: 700,
										letterSpacing: '-0.02em',
										fontVariantNumeric: 'tabular-nums',
										whiteSpace: 'nowrap',
										color: f.color
									}}
								>
									{f.value}
								</Typography>
								<Typography
									component="dd"
									sx={{
										m: 0,
										mt: 0.25,
										fontSize: '0.71rem',
										fontWeight: f.label === 'Saldo final' ? 600 : 400,
										color: f.hintColor
									}}
								>
									{f.hint}
								</Typography>
							</Box>
						</Tooltip>
					))}
				</Box>
			</Box>
		</Box>
	);
}

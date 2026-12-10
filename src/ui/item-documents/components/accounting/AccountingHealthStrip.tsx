import { Box, Button, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { StockAccountingSummary } from '@/core/stock/domain/entities/StockAccountingSummary';
import { formatMoney, formatQuantity } from '@/core/stock/domain/rules/quantityFormat';
import { dec, isPositiveText } from '@/core/stock/domain/rules/decimal';
import { getAccountingPalette } from './accountingPalette';

interface AccountingHealthStripProps {
	summary: StockAccountingSummary;
	onOpenAlerts: () => void;
	onOpenItems: () => void;
}

export function countHealthAlerts(health: StockAccountingSummary['health']): number {
	const hasUnabsorbed =
		isPositiveText(health.unabsorbedCosts.priceCreditAmount) || isPositiveText(health.unabsorbedCosts.valuationAmount);
	return (
		health.unvaluedLots.documentsCount +
		health.negativeBalances.count +
		health.zeroCostExits.count +
		(hasUnabsorbed ? health.unabsorbedCosts.linesCount : 0)
	);
}

interface ControlRow {
	label: string;
	value: string;
	hint: string;
	active: boolean;
	accent: string;
	badgeBg: string;
}

const linkSx = {
	p: 0,
	minWidth: 0,
	fontSize: '0.78rem',
	fontWeight: 600,
	textTransform: 'none',
	'&:hover': { bgcolor: 'transparent', textDecoration: 'underline' }
} as const;

/**
 * Left side panel of the accounting summary (zero duplication with the filter bar):
 * 1) Control de cierre checklist, 2) Top stocked items by closing value, 3) Period audit counters.
 */
export default function AccountingHealthStrip({ summary, onOpenAlerts, onOpenItems }: AccountingHealthStripProps) {
	const theme = useTheme();
	const palette = getAccountingPalette(theme);
	const { period, reconciliation, health, items, annexes } = summary;
	const hasUnabsorbed =
		isPositiveText(health.unabsorbedCosts.priceCreditAmount) || isPositiveText(health.unabsorbedCosts.valuationAmount);
	const totalAlerts = countHealthAlerts(health);
	const isClean = totalAlerts === 0;

	const firstUnvalued = health.unvaluedLots.items[0];
	const firstNeg = health.negativeBalances.items[0];
	const firstZero = health.zeroCostExits.items[0];

	const warnAccent = theme.palette.warning.dark;
	const warnBg = theme.palette.mode === 'dark' ? 'rgba(237, 108, 2, 0.16)' : 'rgba(237, 108, 2, 0.10)';

	const rows: ControlRow[] = [
		{
			label: 'Remitos sin factura',
			value: health.unvaluedLots.documentsCount > 0 ? String(health.unvaluedLots.documentsCount) : '0',
			hint: firstUnvalued
				? `Remito N.º ${firstUnvalued.documentNumber} · ${firstUnvalued.itemName}${health.unvaluedLots.items.length > 1 ? ` (+${health.unvaluedLots.items.length - 1})` : ''}`
				: 'Sin remitos abiertos',
			active: health.unvaluedLots.documentsCount > 0,
			accent: warnAccent,
			badgeBg: warnBg
		},
		{
			label: 'Saldos negativos',
			value: health.negativeBalances.count > 0 ? String(health.negativeBalances.count) : '0',
			hint: firstNeg ? `${firstNeg.itemName} (${formatQuantity(firstNeg.quantity, firstNeg.unitSymbol)})` : 'Todos los saldos ≥ 0',
			active: health.negativeBalances.count > 0,
			accent: palette.outbound.accent,
			badgeBg: palette.outbound.badgeBg
		},
		{
			label: 'Salidas en $ 0',
			value: health.zeroCostExits.count > 0 ? String(health.zeroCostExits.count) : '0',
			hint: firstZero ? `N.º ${firstZero.documentNumber} · ${firstZero.itemName}` : 'Todas con costo asignado',
			active: health.zeroCostExits.count > 0,
			accent: warnAccent,
			badgeBg: warnBg
		},
		{
			label: 'Ajustes sobre lo consumido',
			value: hasUnabsorbed ? formatMoney(health.unabsorbedCosts.netAmount) : '$ 0,00',
			hint: hasUnabsorbed ? 'Impacta en resultados (no en stock)' : 'Sin costos no absorbidos',
			active: hasUnabsorbed,
			accent: palette.adjustment.accent,
			badgeBg: palette.adjustment.badgeBg
		}
	];

	const closingTotalDec = dec(reconciliation.closingValue) ?? 0n;
	const topItems = [...items]
		.filter((it) => (dec(it.closingValue) ?? 0n) > 0n)
		.sort((a, b) => {
			const diff = (dec(b.closingValue) ?? 0n) - (dec(a.closingValue) ?? 0n);
			return diff > 0n ? 1 : diff < 0n ? -1 : 0;
		})
		.slice(0, 3);

	const hairline = `1px solid ${theme.palette.divider}`;
	const listBoxSx = { border: hairline, borderRadius: '6px', overflow: 'hidden', bgcolor: 'background.paper' } as const;

	return (
		<Box
			component="aside"
			aria-label="Control de cierre y auditoría del período"
			sx={{
				flex: '1 1 285px',
				maxWidth: { lg: 300 },
				minWidth: 0,
				bgcolor: 'background.default',
				borderRight: { lg: hairline },
				borderBottom: { xs: hairline, lg: 'none' },
				'& > * + *': { borderTop: hairline }
			}}
		>
			{/* 1. Structured Control de cierre checklist */}
			<Box sx={{ p: 2.25 }}>
				<Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.25 }}>
					<Box>
						<Typography sx={{ fontSize: '0.86rem', fontWeight: 700, color: 'text.primary', lineHeight: 1.25 }}>
							Control de cierre
						</Typography>
						<Typography
							variant="caption"
							sx={{
								display: 'block',
								mt: 0.15,
								fontSize: '0.72rem',
								fontWeight: 600,
								color: isClean ? palette.inbound.accent : palette.outbound.accent
							}}
						>
							{isClean ? 'Sin observaciones pendientes' : `${totalAlerts} ${totalAlerts === 1 ? 'pendiente' : 'pendientes'} de revisión`}
						</Typography>
					</Box>
					<Button variant="text" size="small" onClick={onOpenAlerts} sx={linkSx}>
						{isClean ? 'Ver anexos' : 'Revisar →'}
					</Button>
				</Stack>

				<Box sx={listBoxSx}>
					<Stack divider={<Box sx={{ borderBottom: hairline }} />}>
						{rows.map((r) => (
							<Box
								key={r.label}
								onClick={r.active ? onOpenAlerts : undefined}
								sx={{
									px: 1.5,
									py: 1.1,
									borderLeft: `3px solid ${r.active ? r.accent : 'transparent'}`,
									cursor: r.active ? 'pointer' : 'default',
									transition: 'background-color 120ms ease',
									'&:hover': r.active ? { bgcolor: 'action.hover' } : undefined
								}}
							>
								<Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
									<Typography
										sx={{
											fontSize: '0.79rem',
											fontWeight: r.active ? 600 : 500,
											color: r.active ? 'text.primary' : 'text.secondary',
											lineHeight: 1.3
										}}
									>
										{r.label}
									</Typography>
									<Stack direction="row" spacing={0.5} alignItems="center" sx={{ flexShrink: 0 }}>
										<Box
											component="span"
											sx={{
												px: 0.8,
												py: 0.15,
												borderRadius: '4px',
												fontSize: '0.73rem',
												fontWeight: r.active ? 700 : 500,
												fontVariantNumeric: 'tabular-nums',
												whiteSpace: 'nowrap',
												bgcolor: r.active ? r.badgeBg : 'transparent',
												color: r.active ? r.accent : 'text.disabled'
											}}
										>
											{r.value}
										</Box>
										{r.active && (
											<FuseSvgIcon size={14} color="action">
												heroicons-outline:chevron-right
											</FuseSvgIcon>
										)}
									</Stack>
								</Stack>
								<Typography variant="caption" sx={{ display: 'block', mt: 0.3, color: 'text.secondary', fontSize: '0.7rem', lineHeight: 1.35 }}>
									{r.hint}
								</Typography>
							</Box>
						))}
					</Stack>
				</Box>
			</Box>

			{/* 2. Top inventory concentration (Pareto view linking to Por artículo) */}
			{topItems.length > 0 && (
				<Box sx={{ p: 2.25 }}>
					<Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.25 }}>
						<Typography sx={{ fontSize: '0.84rem', fontWeight: 700, color: 'text.primary' }}>
							Mayor valor en stock
						</Typography>
						<Button variant="text" size="small" onClick={onOpenItems} sx={linkSx}>
							Ver {items.length} →
						</Button>
					</Stack>

					<Box sx={listBoxSx}>
						<Stack divider={<Box sx={{ borderBottom: hairline }} />}>
							{topItems.map((it) => {
								const valDec = dec(it.closingValue) ?? 0n;
								const sharePct = closingTotalDec > 0n ? Math.round(Number((valDec * 1000n) / closingTotalDec) / 10) : 0;
								return (
									<Box
										key={it.itemId}
										onClick={onOpenItems}
										sx={{
											px: 1.5,
											py: 1,
											cursor: 'pointer',
											transition: 'background-color 120ms ease',
											'&:hover': { bgcolor: 'action.hover' }
										}}
									>
										<Stack direction="row" justifyContent="space-between" alignItems="baseline" spacing={1}>
											<Typography noWrap sx={{ fontSize: '0.78rem', fontWeight: 500, color: 'text.primary', minWidth: 0 }}>
												{it.name}
											</Typography>
											<Typography sx={{ fontSize: '0.78rem', fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', flexShrink: 0 }}>
												{formatMoney(it.closingValue)}
											</Typography>
										</Stack>
										<Typography variant="caption" sx={{ display: 'block', mt: 0.2, color: 'text.secondary', fontSize: '0.69rem' }}>
											{formatQuantity(it.closingQuantity, it.unitSymbol)}
											{sharePct > 0 ? ` · ${sharePct}% del cierre` : ''}
										</Typography>
									</Box>
								);
							})}
						</Stack>
					</Box>
				</Box>
			)}

			{/* 3. Period audit counters */}
			<Box sx={{ p: 2.25 }}>
				<Typography sx={{ fontSize: '0.84rem', fontWeight: 700, color: 'text.primary', mb: 1.25 }}>
					Auditoría del período
				</Typography>
				<Box sx={listBoxSx}>
					<Stack divider={<Box sx={{ borderBottom: hairline }} />}>
						<Stack
							direction="row"
							justifyContent="space-between"
							alignItems="center"
							onClick={annexes.transfers.length > 0 ? onOpenAlerts : undefined}
							sx={{
								px: 1.5,
								py: 1,
								cursor: annexes.transfers.length > 0 ? 'pointer' : 'default',
								'&:hover': annexes.transfers.length > 0 ? { bgcolor: 'action.hover' } : undefined
							}}
						>
							<Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
								Transferencias internas {period.scope === 'COMPANY' ? '(neto $ 0)' : ''}
							</Typography>
							<Typography sx={{ fontSize: '0.79rem', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
								{annexes.transfers.length}
							</Typography>
						</Stack>
						<Stack
							direction="row"
							justifyContent="space-between"
							alignItems="center"
							onClick={annexes.reversals.length > 0 ? onOpenAlerts : undefined}
							sx={{
								px: 1.5,
								py: 1,
								cursor: annexes.reversals.length > 0 ? 'pointer' : 'default',
								'&:hover': annexes.reversals.length > 0 ? { bgcolor: 'action.hover' } : undefined
							}}
						>
							<Typography sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>Anulaciones neteadas</Typography>
							<Typography sx={{ fontSize: '0.79rem', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
								{annexes.reversals.length}
							</Typography>
						</Stack>
					</Stack>
				</Box>
			</Box>
		</Box>
	);
}

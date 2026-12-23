import { useState } from 'react';
import {
	Box,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableFooter,
	TableHead,
	TableRow,
	Typography
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import { useTheme } from '@mui/material/styles';
import { CategoryConsumptionRow } from '@/core/stock/domain/entities/StockAccountingSummary';
import { formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import { dec, isZero } from '@/core/stock/domain/rules/decimal';
import { getAccountingPalette } from './accountingPalette';
import AccountingCategoriesChart from './AccountingCategoriesChart';
import ViewModeToggle, { AccountingViewMode } from './ViewModeToggle';

interface AccountingCategoriesGridProps {
	rows: CategoryConsumptionRow[];
}

function moneyOrDash(raw: string): { text: string; muted: boolean } {
	const d = dec(raw);
	if (d === null || isZero(d)) return { text: '—', muted: true };
	return { text: formatMoney(raw), muted: false };
}

/**
 * Compact 4-column consumption breakdown by supply category (Rubro + mov. caption, Lotes/IA, General, Total),
 * sized to sit side-by-side with AccountingReconciliationGrid without horizontal overflow.
 */
export default function AccountingCategoriesGrid({ rows }: AccountingCategoriesGridProps) {
	const theme = useTheme();
	const palette = getAccountingPalette(theme);
	const [viewMode, setViewMode] = useState<AccountingViewMode>('table');

	const totalProd = rows.reduce((s, r) => s + (dec(r.productiveCost) ?? 0n), 0n);
	const totalGen = rows.reduce((s, r) => s + (dec(r.generalCost) ?? 0n), 0n);
	const totalAll = rows.reduce((s, r) => s + (dec(r.totalCost) ?? 0n), 0n);
	const totalMoves = rows.reduce((s, r) => s + r.documentsCount, 0);

	const rowCellSx = { py: 0.9, px: 0.75, fontSize: '0.78rem', borderBottom: 1, borderColor: 'divider' } as const;
	const numSx = { ...rowCellSx, fontSize: '0.75rem', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', textAlign: 'right' as const } as const;
	const headSx = { ...rowCellSx, py: 0.85, fontWeight: 600, fontSize: '0.71rem', color: 'text.secondary', whiteSpace: 'nowrap' } as const;
	const doubleBorder = `2px solid ${theme.palette.divider}`;

	return (
		<Box component="section" sx={{ px: { xs: 2, xl: 2.5 }, py: 2.25, display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 0 }}>
			<Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
				<Box sx={{ minWidth: 0 }}>
					<Typography component="h2" sx={{ fontWeight: 700, fontSize: '0.92rem', color: 'text.primary', lineHeight: 1.3 }}>
						Consumos por rubro de insumo
					</Typography>
					<Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.73rem', display: 'block', mt: 0.25 }}>
						Costo directo ganadero (lotes / IA) vs. uso general.
					</Typography>
				</Box>

				<ViewModeToggle value={viewMode} onChange={setViewMode} label="consumos por rubro" />
			</Stack>

			{viewMode === 'chart' ? (
				<AccountingCategoriesChart rows={rows} />
			) : (
			<TableContainer phoneLayout="scroll" sx={{ overflowX: 'auto', border: 1, borderColor: 'divider', borderRadius: '4px', bgcolor: 'background.paper' }}>
				<Table size="small" sx={{ minWidth: 310 }}>
					<TableHead>
						<TableRow sx={{ bgcolor: palette.neutral.surface }}>
							<TableCell sx={{ ...headSx, pl: 1.5 }}>Rubro</TableCell>
							<TableCell sx={{ ...headSx, textAlign: 'right' }}>Lotes / IA</TableCell>
							<TableCell sx={{ ...headSx, textAlign: 'right' }}>General</TableCell>
							<TableCell sx={{ ...headSx, textAlign: 'right', pr: 1.5 }}>Total ($)</TableCell>
						</TableRow>
					</TableHead>
					<TableBody>
						{rows.length === 0 ? (
							<TableRow>
								<TableCell colSpan={4} sx={{ ...rowCellSx, py: 3.5, textAlign: 'center', color: 'text.secondary', borderBottom: 0 }}>
									Sin consumos registrados en este período.
								</TableCell>
							</TableRow>
						) : (
							rows.map((c) => {
								const prod = moneyOrDash(c.productiveCost);
								const gen = moneyOrDash(c.generalCost);
								return (
									<TableRow key={String(c.categoryId ?? c.categoryName)} hover>
										<TableCell sx={{ ...rowCellSx, pl: 1.5 }}>
											<Typography component="span" sx={{ fontSize: '0.79rem', fontWeight: 500, color: 'text.primary', lineHeight: 1.3 }}>
												{c.categoryName}
											</Typography>
											<Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', fontSize: '0.69rem', lineHeight: 1.3, mt: 0.15 }}>
												{c.documentsCount} {c.documentsCount === 1 ? 'mov.' : 'movs.'}
											</Typography>
										</TableCell>
										<TableCell sx={{ ...numSx, color: prod.muted ? 'text.disabled' : 'text.primary', verticalAlign: 'top', pt: 1.05 }}>
											{prod.text}
										</TableCell>
										<TableCell sx={{ ...numSx, color: gen.muted ? 'text.disabled' : 'text.primary', verticalAlign: 'top', pt: 1.05 }}>
											{gen.text}
										</TableCell>
										<TableCell sx={{ ...numSx, pr: 1.5, fontSize: '0.77rem', fontWeight: 600, color: 'text.primary', verticalAlign: 'top', pt: 1.05 }}>
											{formatMoney(c.totalCost)}
										</TableCell>
									</TableRow>
								);
							})
						)}
					</TableBody>
					{rows.length > 0 && (
						<TableFooter>
							<TableRow sx={{ bgcolor: palette.closing.surface }}>
								<TableCell sx={{ ...rowCellSx, pl: 1.5, py: 1.1, borderTop: doubleBorder, borderBottom: 0, fontWeight: 700, fontSize: '0.8rem', color: 'text.primary' }}>
									Total
									<Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', fontWeight: 400, fontSize: '0.69rem' }}>
										{totalMoves} {totalMoves === 1 ? 'mov.' : 'movs.'}
									</Typography>
								</TableCell>
								<TableCell sx={{ ...numSx, py: 1.1, borderTop: doubleBorder, borderBottom: 0, fontWeight: 600, color: 'text.primary' }}>
									{formatMoney(totalProd)}
								</TableCell>
								<TableCell sx={{ ...numSx, py: 1.1, borderTop: doubleBorder, borderBottom: 0, fontWeight: 600, color: 'text.primary' }}>
									{formatMoney(totalGen)}
								</TableCell>
								<TableCell sx={{ ...numSx, pr: 1.5, py: 1.1, borderTop: doubleBorder, borderBottom: 0, fontWeight: 800, fontSize: '0.81rem', color: 'text.primary' }}>
									{formatMoney(totalAll)}
								</TableCell>
							</TableRow>
						</TableFooter>
					)}
				</Table>
			</TableContainer>
			)}
		</Box>
	);
}

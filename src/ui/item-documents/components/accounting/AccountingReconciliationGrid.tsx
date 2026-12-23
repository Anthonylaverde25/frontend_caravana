import { useState } from 'react';
import {
	Alert,
	Box,
	FormControlLabel,
	Stack,
	Switch,
	Table,
	TableBody,
	TableCell,
	TableFooter,
	TableHead,
	TableRow,
	Tooltip,
	Typography
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import { useTheme } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { StockAccountingBucket, StockAccountingSummary } from '@/core/stock/domain/entities/StockAccountingSummary';
import { formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import { dec, isZero, round } from '@/core/stock/domain/rules/decimal';
import { AccountingTone, getAccountingPalette } from './accountingPalette';
import AccountingReconciliationChart from './AccountingReconciliationChart';
import ViewModeToggle, { AccountingViewMode } from './ViewModeToggle';

interface AccountingReconciliationGridProps {
	reconciliation: StockAccountingSummary['reconciliation'];
}

interface StatementGroup {
	id: string;
	name: string;
	tone: Extract<AccountingTone, 'inbound' | 'outbound' | 'adjustment'>;
	prefix: '+' | '−' | 'auto';
	total: string;
	rows: StockAccountingBucket[];
}

function hasActivity(b: StockAccountingBucket): boolean {
	const d = dec(b.amount);
	return b.documentsCount > 0 || (d !== null && !isZero(d));
}

function signedMoney(value: string, prefix: '+' | '−' | 'auto'): string {
	const d = dec(value);
	if (d === null || isZero(d)) return formatMoney('0');
	if (prefix === '+') return `+ ${formatMoney(value)}`;
	if (prefix === '−') return `− ${formatMoney(value)}`;
	return d > 0n ? `+ ${formatMoney(value)}` : formatMoney(value);
}

function warningFor(b: StockAccountingBucket): string | undefined {
	if (b.attention && b.hasUnvalued) return 'Definir contrapartida contable · incluye unidades sin valorizar';
	if (b.attention) return 'Sin comprobante fiscal: definir contrapartida contable';
	if (b.hasUnvalued) return 'Incluye unidades ingresadas sin valorizar (pendientes de factura)';
	return undefined;
}

/**
 * Compact 3-column financial-statement table (Concepto + Respaldo caption, Mov., Importe)
 * sized to pair cleanly side-by-side with AccountingCategoriesGrid.
 */
export default function AccountingReconciliationGrid({ reconciliation }: AccountingReconciliationGridProps) {
	const theme = useTheme();
	const palette = getAccountingPalette(theme);
	const [viewMode, setViewMode] = useState<AccountingViewMode>('table');
	const [showEmpty, setShowEmpty] = useState(false);

	const filterRows = (list: StockAccountingBucket[]) => (showEmpty ? list : list.filter(hasActivity));
	const allGroups: StatementGroup[] = [
		{ id: 'entries', name: 'Entradas', tone: 'inbound', prefix: '+', total: reconciliation.totalEntries, rows: filterRows(reconciliation.entries) },
		{ id: 'exits', name: 'Salidas', tone: 'outbound', prefix: '−', total: reconciliation.totalExits, rows: filterRows(reconciliation.exits) },
		{ id: 'adjustments', name: 'Ajustes de valor', tone: 'adjustment', prefix: 'auto', total: reconciliation.totalAdjustments, rows: filterRows(reconciliation.adjustments) }
	];
	const groups = allGroups.filter((g) => g.rows.length > 0 || showEmpty);

	const totalRaw = reconciliation.entries.length + reconciliation.exits.length + reconciliation.adjustments.length;
	const hiddenCount = totalRaw - groups.reduce((acc, g) => acc + g.rows.length, 0);

	const netVariation =
		(dec(reconciliation.totalEntries) ?? 0n) -
		(dec(reconciliation.totalExits) ?? 0n) +
		(dec(reconciliation.totalAdjustments) ?? 0n);

	const diffDec = dec(reconciliation.materializedDiff);
	const hasMaterializedDiff = diffDec !== null && !isZero(round(diffDec, 2));

	const rowCellSx = { py: 0.85, px: 1, fontSize: '0.79rem', borderBottom: 1, borderColor: 'divider' } as const;
	const numSx = { ...rowCellSx, fontSize: '0.77rem', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', textAlign: 'right' as const } as const;
	const headSx = { ...rowCellSx, py: 0.85, fontWeight: 600, fontSize: '0.71rem', color: 'text.secondary', whiteSpace: 'nowrap' } as const;
	const doubleBorder = `2px solid ${theme.palette.divider}`;

	return (
		<Box component="section" sx={{ px: { xs: 2, xl: 2.5 }, py: 2.25, display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: 0 }}>
			<Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
				<Box sx={{ minWidth: 0 }}>
					<Typography component="h2" sx={{ fontWeight: 700, fontSize: '0.92rem', color: 'text.primary', lineHeight: 1.3 }}>
						Cómo varió tu stock en el período
					</Typography>
					<Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.73rem', display: 'block', mt: 0.25 }}>
						Entradas, salidas y ajustes entre apertura y cierre.
					</Typography>
				</Box>

				<ViewModeToggle value={viewMode} onChange={setViewMode} label="variación de stock" />
			</Stack>

			{viewMode === 'chart' ? (
				<AccountingReconciliationChart reconciliation={reconciliation} />
			) : (
				<>
					<TableContainer phoneLayout="scroll" sx={{ overflowX: 'auto', border: 1, borderColor: 'divider', borderRadius: '4px', bgcolor: 'background.paper' }}>
				<Table size="small" sx={{ minWidth: 340 }}>
					<TableHead>
						<TableRow sx={{ bgcolor: palette.neutral.surface }}>
							<TableCell sx={{ ...headSx, pl: 1.5 }}>Concepto</TableCell>
							<TableCell sx={{ ...headSx, textAlign: 'right', width: 44 }}>Mov.</TableCell>
							<TableCell sx={{ ...headSx, textAlign: 'right', pr: 1.5, width: 126 }}>Importe ($)</TableCell>
						</TableRow>
					</TableHead>

					<TableBody>
						{groups.length === 0 ? (
							<TableRow>
								<TableCell colSpan={3} sx={{ ...rowCellSx, py: 3.5, textAlign: 'center', color: 'text.secondary' }}>
									Sin movimientos valuados en este período.
								</TableCell>
							</TableRow>
						) : (
							groups.map((group) => {
								const tone = palette[group.tone];
								const groupMoves = group.rows.reduce((s, r) => s + r.documentsCount, 0);

								return [
									<TableRow key={`grp-${group.id}`} sx={{ bgcolor: palette.neutral.surface }}>
										<TableCell
											sx={{
												...rowCellSx,
												py: 0.85,
												pl: 1.5,
												borderLeft: `3px solid ${tone.accent}`,
												fontWeight: 700,
												fontSize: '0.81rem',
												color: 'text.primary'
											}}
										>
											{group.name}
										</TableCell>
										<TableCell sx={{ ...numSx, py: 0.85, fontWeight: 600, color: 'text.secondary' }}>
											{groupMoves}
										</TableCell>
										<TableCell sx={{ ...numSx, py: 0.85, pr: 1.75, fontWeight: 700, color: tone.accent }}>
											{signedMoney(group.total, group.prefix)}
										</TableCell>
									</TableRow>,
									...group.rows.map((b) => {
										const warning = warningFor(b);
										return (
											<TableRow key={b.key} hover>
												<TableCell sx={{ ...rowCellSx, pl: 2.75 }}>
													<Stack direction="row" spacing={0.6} alignItems="center">
														<Tooltip title={`Imputación contable sugerida: ${b.account}`} placement="top-start">
															<Typography component="span" sx={{ fontSize: '0.8rem', color: 'text.primary', lineHeight: 1.3 }}>
																{b.label}
															</Typography>
														</Tooltip>
														{warning && (
															<Tooltip title={warning} arrow>
																<Box component="span" sx={{ color: 'warning.main', display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
																	<FuseSvgIcon size={14}>heroicons-outline:exclamation-triangle</FuseSvgIcon>
																</Box>
															</Tooltip>
														)}
													</Stack>
													<Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', fontSize: '0.7rem', lineHeight: 1.3, mt: 0.15 }}>
														{b.documentarySupport}
													</Typography>
												</TableCell>
												<TableCell sx={{ ...numSx, color: 'text.secondary', verticalAlign: 'top', pt: 1.05 }}>
													{b.documentsCount}
												</TableCell>
												<TableCell sx={{ ...numSx, pr: 1.75, fontWeight: 500, color: 'text.primary', verticalAlign: 'top', pt: 1.05 }}>
													{signedMoney(b.amount, group.prefix)}
												</TableCell>
											</TableRow>
										);
									})
								];
							})
						)}
					</TableBody>

					<TableFooter>
						<TableRow>
							<TableCell colSpan={2} sx={{ ...rowCellSx, pl: 1.75, borderTop: doubleBorder, fontWeight: 600, color: 'text.secondary' }}>
								Variación neta del período
							</TableCell>
							<TableCell
								sx={{
									...numSx,
									pr: 1.75,
									borderTop: doubleBorder,
									fontWeight: 700,
									color: netVariation >= 0n ? palette.inbound.accent : palette.outbound.accent
								}}
							>
								{netVariation > 0n ? `+ ${formatMoney(netVariation)}` : formatMoney(netVariation)}
							</TableCell>
						</TableRow>
						<TableRow sx={{ bgcolor: palette.closing.surface }}>
							<TableCell colSpan={2} sx={{ ...rowCellSx, pl: 1.75, py: 1.1, borderBottom: 0, fontWeight: 700, fontSize: '0.83rem', color: 'text.primary' }}>
								Saldo final del período
								<Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', fontWeight: 400, fontSize: '0.7rem' }}>
									Inicial {formatMoney(reconciliation.openingValue)} + variación neta
								</Typography>
							</TableCell>
							<TableCell sx={{ ...numSx, pr: 1.75, py: 1.1, borderBottom: 0, fontWeight: 800, fontSize: '0.88rem', color: 'text.primary' }}>
								{formatMoney(reconciliation.closingValue)}
							</TableCell>
						</TableRow>
					</TableFooter>
				</Table>
			</TableContainer>

			{(hiddenCount > 0 || showEmpty) && (
				<Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: -0.5 }}>
					<FormControlLabel
						control={<Switch size="small" checked={showEmpty} onChange={(_, checked) => setShowEmpty(checked)} />}
						label={
							<Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500, fontSize: '0.72rem' }}>
								Mostrar conceptos sin movimiento ({hiddenCount})
							</Typography>
						}
						sx={{ m: 0 }}
					/>
				</Box>
			)}
				</>
			)}

			{hasMaterializedDiff && (
				<Alert severity="info" sx={{ fontSize: '0.76rem', py: 0.4 }}>
					Diferencia vs. depósitos ({formatMoney(reconciliation.materializedValue)}):{' '}
					<strong>{formatMoney(reconciliation.materializedDiff)}</strong>.
				</Alert>
			)}
		</Box>
	);
}

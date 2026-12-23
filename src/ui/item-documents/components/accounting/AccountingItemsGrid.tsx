import { useMemo, useState } from 'react';
import { FormControlLabel, Stack, Switch, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from 'src/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import { StockAccountingItemRow } from '@/core/stock/domain/entities/StockAccountingSummary';
import { formatDate, formatMoney, formatQuantity, formatUnitCost } from '@/core/stock/domain/rules/quantityFormat';
import { isPositiveText } from '@/core/stock/domain/rules/decimal';
import { useOriginState } from '@/hooks/useBackUrl';

interface AccountingItemsGridProps {
	items: StockAccountingItemRow[];
}

/** Per-item stock reconciliation with search, alert filter, CPP closing value and Art. 56 last purchase reference. */
export default function AccountingItemsGrid({ items }: AccountingItemsGridProps) {
	const navigate = useNavigate();
	const origin = useOriginState();
	const { headSx, indexSx, textCellSx, zebraBg } = useGridCellStyles();
	const [search, setSearch] = useState('');
	const [onlyAlerts, setOnlyAlerts] = useState(false);

	const alertCount = useMemo(
		() => items.filter((it) => it.isNegative || isPositiveText(it.unvaluedQuantity)).length,
		[items]
	);

	const visible = useMemo(() => {
		const q = search.trim().toLowerCase();
		return items.filter((it) => {
			if (onlyAlerts && !it.isNegative && !isPositiveText(it.unvaluedQuantity)) return false;
			if (!q) return true;
			return (
				it.name.toLowerCase().includes(q) ||
				it.category.toLowerCase().includes(q) ||
				it.code.toLowerCase().includes(q)
			);
		});
	}, [items, search, onlyAlerts]);

	return (
		<Stack spacing={1.5}>
			<Stack direction="row" spacing={1.5} alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap>
				<TextField
					size="small"
					placeholder="Buscar artículo o rubro…"
					value={search}
					onChange={(e) => setSearch(e.target.value)}
					sx={{ width: 260 }}
				/>
				{alertCount > 0 && (
					<FormControlLabel
						control={
							<Switch
								size="small"
								checked={onlyAlerts}
								onChange={(_, checked) => setOnlyAlerts(checked)}
							/>
						}
						label={
							<Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
								Solo con alertas ({alertCount})
							</Typography>
						}
						sx={{ m: 0 }}
					/>
				)}
			</Stack>

			<SheetGrid minWidth={880} maxHeight={520}>
				<TableHead>
					<TableRow>
						<TableCell sx={indexSx}>#</TableCell>
						<TableCell sx={headSx}>Artículo</TableCell>
						<TableCell sx={{ ...headSx, width: 105 }}>Rubro</TableCell>
						<TableCell sx={{ ...headSx, width: 96 }} align="right">Saldo ini.</TableCell>
						<TableCell sx={{ ...headSx, width: 96 }} align="right">Entradas</TableCell>
						<TableCell sx={{ ...headSx, width: 96 }} align="right">Salidas</TableCell>
						<TableCell sx={{ ...headSx, width: 102 }} align="right">Saldo fin.</TableCell>
						<TableCell sx={{ ...headSx, width: 122 }} align="right">
							<Tooltip title="Valuación por Costo Promedio Ponderado neto de IVA recuperable.">
								<span>Valor CPP ($)</span>
							</Tooltip>
						</TableCell>
						<TableCell sx={{ ...headSx, width: 138 }} align="right">
							<Tooltip title="Última compra valuada hasta el corte. 'bimestre' indica que entra en los últimos 2 meses (referencia Ganancias Art. 56 y RT 54).">
								<span>Últ. compra</span>
							</Tooltip>
						</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{visible.length === 0 && (
						<SheetGridEmptyRow colSpan={9}>
							{items.length === 0
								? 'Sin movimientos de artículos en este período.'
								: 'Ningún artículo coincide con el filtro.'}
						</SheetGridEmptyRow>
					)}
					{visible.map((it, index) => (
						<TableRow
							key={it.itemId}
							hover
							onClick={() => navigate(`/items/${it.itemId}`, { state: origin })}
							sx={{ cursor: 'pointer', bgcolor: index % 2 === 1 ? zebraBg : undefined }}
						>
							<TableCell sx={indexSx}>{index + 1}</TableCell>
							<TableCell sx={{ ...textCellSx, fontWeight: 600 }}>
								{it.name}
								{it.isNegative && (
									<Typography component="div" variant="caption" sx={{ color: 'error.main', fontWeight: 600, fontSize: '0.66rem', lineHeight: 1.2 }}>
										Saldo negativo
									</Typography>
								)}
								{isPositiveText(it.unvaluedQuantity) && (
									<Typography component="div" variant="caption" sx={{ color: 'warning.dark', fontWeight: 600, fontSize: '0.66rem', lineHeight: 1.2 }}>
										{formatQuantity(it.unvaluedQuantity, it.unitSymbol)} sin valorizar
									</Typography>
								)}
							</TableCell>
							<TableCell sx={{ ...textCellSx, color: 'text.secondary' }}>{it.category}</TableCell>
							<TableCell sx={{ ...textCellSx, color: 'text.secondary', whiteSpace: 'nowrap' }} align="right">
								{formatQuantity(it.openingQuantity, it.unitSymbol)}
							</TableCell>
							<TableCell sx={{ ...textCellSx, color: 'success.main', whiteSpace: 'nowrap' }} align="right">
								{isPositiveText(it.entriesQuantity) ? `+${formatQuantity(it.entriesQuantity, it.unitSymbol)}` : '—'}
							</TableCell>
							<TableCell sx={{ ...textCellSx, color: 'error.main', whiteSpace: 'nowrap' }} align="right">
								{isPositiveText(it.exitsQuantity) ? `−${formatQuantity(it.exitsQuantity, it.unitSymbol)}` : '—'}
							</TableCell>
							<TableCell sx={{ ...textCellSx, fontWeight: 700, whiteSpace: 'nowrap', color: it.isNegative ? 'error.main' : 'text.primary' }} align="right">
								{formatQuantity(it.closingQuantity, it.unitSymbol)}
							</TableCell>
							<TableCell sx={{ ...textCellSx, fontWeight: 700, whiteSpace: 'nowrap' }} align="right">
								{formatMoney(it.closingValue)}
							</TableCell>
							<TableCell sx={{ ...textCellSx, whiteSpace: 'nowrap' }} align="right">
								{it.lastPurchaseUnitCost !== null ? (
									<>
										<Typography component="div" sx={{ fontSize: '0.82rem', fontWeight: 600, lineHeight: 1.25 }}>
											{formatUnitCost(it.lastPurchaseUnitCost)}
										</Typography>
										<Typography
											component="div"
											variant="caption"
											sx={{
												color: it.lastPurchaseInBimestre ? 'success.main' : 'text.secondary',
												fontSize: '0.66rem',
												lineHeight: 1.2
											}}
										>
											{formatDate(it.lastPurchaseDate)}
											{it.lastPurchaseInBimestre ? ' · bimestre' : ''}
										</Typography>
									</>
								) : (
									<Typography component="span" sx={{ color: 'text.disabled', fontSize: '0.8rem' }}>—</Typography>
								)}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</SheetGrid>
		</Stack>
	);
}

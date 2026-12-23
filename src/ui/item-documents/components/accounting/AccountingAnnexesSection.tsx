import { Alert, Box, Link, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router';
import { StockAccountingSummary } from '@/core/stock/domain/entities/StockAccountingSummary';
import { formatDate, formatMoney, formatQuantity } from '@/core/stock/domain/rules/quantityFormat';
import { isPositiveText } from '@/core/stock/domain/rules/decimal';
import { useOriginState } from '@/hooks/useBackUrl';

interface AccountingAnnexesSectionProps {
	summary: StockAccountingSummary;
}

/** Actionable list of pre-closing alerts (with direct links to resolve) plus internal transfers & reversals annexes. */
export default function AccountingAnnexesSection({ summary }: AccountingAnnexesSectionProps) {
	const origin = useOriginState();
	const { health, annexes, period } = summary;
	const hasUnabsorbed = health.unabsorbedCosts.items.length > 0;
	const hasAnyAlert =
		health.unvaluedLots.items.length > 0 ||
		health.negativeBalances.items.length > 0 ||
		health.zeroCostExits.items.length > 0 ||
		hasUnabsorbed;

	return (
		<Stack spacing={2.5}>
			{/* Actionable Pending Items */}
			<Stack spacing={1.5}>
				<Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: '0.92rem' }}>
					Pendientes y alertas para revisar
				</Typography>

				{!hasAnyAlert && (
					<Alert severity="success" sx={{ fontSize: '0.82rem' }}>
						No hay pendientes de cierre en este período: sin remitos sin factura, saldos negativos, salidas en $ 0 ni
						ajustes sobre mercadería ya consumida.
					</Alert>
				)}

				{health.unvaluedLots.items.length > 0 && (
					<Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: '6px', bgcolor: 'background.paper' }}>
						<Stack spacing={0.75}>
							<Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color: 'warning.dark' }}>
								Remitos sin factura ({health.unvaluedLots.documentsCount})
							</Typography>
							<Typography variant="caption" color="text.secondary">
								Mercadería ingresada pendiente de valorizar: su costo definitivo entra cuando se registra la factura.
							</Typography>
							{health.unvaluedLots.items.map((x, i) => (
								<Stack key={`${x.documentId}-${x.itemId}-${i}`} direction="row" justifyContent="space-between" alignItems="center" sx={{ py: 0.5, borderTop: 1, borderColor: 'divider' }}>
									<Typography variant="body2">
										<Link component={RouterLink} to={`/item-documents/${x.documentId}`} sx={{ fontWeight: 600 }}>
											Remito N.º {x.documentNumber}
										</Link>
										{' · '}{x.itemName}{' · '}{x.warehouseCode}{' · '}{formatDate(x.occurredAt)}
									</Typography>
									<Typography variant="body2" sx={{ fontWeight: 600, color: 'warning.dark', whiteSpace: 'nowrap' }}>
										{formatQuantity(x.remainingQuantity, x.unitSymbol)} en depósito
										{isPositiveText(x.consumedQuantity) ? ` · ${formatQuantity(x.consumedQuantity, x.unitSymbol)} consumido` : ''}
									</Typography>
								</Stack>
							))}
						</Stack>
					</Box>
				)}

				{health.negativeBalances.items.length > 0 && (
					<Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: '6px', bgcolor: 'background.paper' }}>
						<Stack spacing={0.75}>
							<Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color: 'error.main' }}>
								Saldos negativos al corte ({health.negativeBalances.count})
							</Typography>
							<Typography variant="caption" color="text.secondary">
								Falta cargar una compra, un remito, una transferencia o un conteo físico en estos artículos.
							</Typography>
							{health.negativeBalances.items.map((x) => (
								<Stack key={`${x.warehouseId}-${x.itemId}`} direction="row" justifyContent="space-between" alignItems="center" sx={{ py: 0.5, borderTop: 1, borderColor: 'divider' }}>
									<Typography variant="body2">
										<Link component={RouterLink} to={`/items/${x.itemId}`} state={origin} sx={{ fontWeight: 600 }}>
											{x.itemName}
										</Link>
										{' · '}{x.warehouseCode} ({x.warehouseName})
									</Typography>
									<Typography variant="body2" sx={{ fontWeight: 700, color: 'error.main', whiteSpace: 'nowrap' }}>
										{formatQuantity(x.quantity, x.unitSymbol)}
									</Typography>
								</Stack>
							))}
						</Stack>
					</Box>
				)}

				{health.zeroCostExits.items.length > 0 && (
					<Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: '6px', bgcolor: 'background.paper' }}>
						<Stack spacing={0.75}>
							<Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color: 'warning.dark' }}>
								Salidas valuadas en $ 0 ({health.zeroCostExits.count})
							</Typography>
							<Typography variant="caption" color="text.secondary">
								Consumos o faltantes sin costo asignado (subestiman el gasto real del período).
							</Typography>
							{health.zeroCostExits.items.map((x, i) => (
								<Stack key={`${x.documentId}-${i}`} direction="row" justifyContent="space-between" alignItems="center" sx={{ py: 0.5, borderTop: 1, borderColor: 'divider' }}>
									<Typography variant="body2">
										<Link component={RouterLink} to={`/item-documents/${x.documentId}`} sx={{ fontWeight: 600 }}>
											{x.documentTypeLabel} N.º {x.documentNumber}
										</Link>
										{' · '}{x.itemName}{' · '}{x.warehouseCode}{' · '}{formatDate(x.occurredAt)}
									</Typography>
									<Typography variant="body2" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
										{formatQuantity(x.quantity, x.unitSymbol)}
									</Typography>
								</Stack>
							))}
						</Stack>
					</Box>
				)}

				{hasUnabsorbed && (
					<Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: '6px', bgcolor: 'background.paper' }}>
						<Stack spacing={0.75}>
							<Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color: 'info.main' }}>
								Ajustes sobre mercadería ya consumida ({formatMoney(health.unabsorbedCosts.netAmount)})
							</Typography>
							<Typography variant="caption" color="text.secondary">
								Bonificaciones o impuestos no recuperables sobre unidades que ya salieron del depósito: van directo a resultados y no alteran el stock actual.
							</Typography>
							{health.unabsorbedCosts.items.map((x, i) => (
								<Stack key={`${x.documentId}-${i}`} direction="row" justifyContent="space-between" alignItems="center" sx={{ py: 0.5, borderTop: 1, borderColor: 'divider' }}>
									<Typography variant="body2">
										<Link component={RouterLink} to={`/item-documents/${x.documentId}`} sx={{ fontWeight: 600 }}>
											Movimiento N.º {x.documentNumber}
										</Link>
										{' · '}{x.itemName}{' · '}{x.warehouseCode}{' · '}{formatDate(x.occurredAt)}
									</Typography>
									<Typography variant="body2" sx={{ fontWeight: 600, color: 'info.main', whiteSpace: 'nowrap' }}>
										{x.type === 'PRICE_CREDIT' ? '− ' : '+ '}{formatMoney(x.amount)}
									</Typography>
								</Stack>
							))}
						</Stack>
					</Box>
				)}
			</Stack>

			{/* Audit Annexes */}
			<Stack spacing={1.5}>
				<Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: '0.92rem' }}>
					Anexos de auditoría
				</Typography>
				<Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '1fr 1fr' }, gap: 2 }}>
					<Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: '6px', bgcolor: 'background.paper' }}>
						<Stack spacing={0.75}>
							<Typography sx={{ fontWeight: 700, fontSize: '0.88rem' }}>
								Transferencias internas ({annexes.transfers.length})
							</Typography>
							<Typography variant="caption" color="text.secondary">
								{period.scope === 'COMPANY'
									? 'Excluidas del resumen consolidado (impacto neto $ 0,00 para la empresa).'
									: 'Incluidas en el resumen del depósito porque alteran su saldo propio.'}
							</Typography>
							{annexes.transfers.length === 0 ? (
								<Typography variant="body2" color="text.secondary">Sin transferencias en el período.</Typography>
							) : (
								annexes.transfers.map((t) => (
									<Stack key={t.documentId} direction="row" justifyContent="space-between" alignItems="center" sx={{ py: 0.5, borderTop: 1, borderColor: 'divider' }}>
										<Typography variant="body2">
											<Link component={RouterLink} to={`/item-documents/${t.documentId}`} sx={{ fontWeight: 600 }}>
												N.º {t.documentNumber}
											</Link>
											{' · '}{t.route}{' · '}{formatDate(t.occurredAt)}
										</Typography>
										<Typography variant="body2" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{formatMoney(t.amount)}</Typography>
									</Stack>
								))
							)}
						</Stack>
					</Box>

					<Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: '6px', bgcolor: 'background.paper' }}>
						<Stack spacing={0.75}>
							<Typography sx={{ fontWeight: 700, fontSize: '0.88rem' }}>
								Anulaciones neteadas ({annexes.reversals.length})
							</Typography>
							<Typography variant="caption" color="text.secondary">
								Operaciones anuladas dentro del mismo período: se netean para no inflar compras ni consumos.
							</Typography>
							{annexes.reversals.length === 0 ? (
								<Typography variant="body2" color="text.secondary">Sin anulaciones neteadas en el período.</Typography>
							) : (
								annexes.reversals.map((r) => (
									<Stack key={r.documentId} direction="row" justifyContent="space-between" alignItems="center" sx={{ py: 0.5, borderTop: 1, borderColor: 'divider' }}>
										<Typography variant="body2">
											<Link component={RouterLink} to={`/item-documents/${r.documentId}`} sx={{ fontWeight: 600 }}>
												N.º {r.documentNumber}
											</Link>
											{' anula '}
											<Link component={RouterLink} to={`/item-documents/${r.reversesDocumentId}`}>
												N.º {r.reversesNumber}
											</Link>
											{r.reversesTypeLabel ? ` (${r.reversesTypeLabel})` : ''}
										</Typography>
										<Typography variant="body2" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{formatMoney(r.amount)}</Typography>
									</Stack>
								))
							)}
						</Stack>
					</Box>
				</Box>
			</Stack>
		</Stack>
	);
}

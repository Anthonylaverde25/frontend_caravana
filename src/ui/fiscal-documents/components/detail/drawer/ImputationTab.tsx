import { Stack, Typography } from '@mui/material';
import { FiscalDocumentDetail } from '@/core/fiscal/domain/entities/FiscalDocument';
import { add, dec, isZero, sub, ZERO } from '@/core/stock/domain/rules/decimal';
import { formatMoney, formatQuantity, formatUnitCost } from '@/core/stock/domain/rules/quantityFormat';
import { destination } from '../lineDestination';
import { DrawerBlock, DrawerTotal, Facts, LinkCard } from './drawerParts';

/**
 * "Imputación": where each peso of the paper went (lienzo: FiscalDocumentDetail): to the warehouse,
 * as a direct expense charged to a batch, or recoverable VAT; then line by line, with its cost and
 * the stock operation it generated. A credit note subtracts.
 */
export default function ImputationTab({ document: d }: { document: FiscalDocumentDetail }) {
	const sign = d.type.sign < 0 ? '−' : '';
	// The operation that moves units; a price credit has its own, linked from its line.
	const unitsOperation = d.stockOperations.find((o) => o.type !== 'PRICE_CREDIT') ?? null;
	const sumOf = (pick: (stocked: boolean) => boolean) =>
		d.lines.filter((l) => pick(l.item.trackStock)).reduce((acc, l) => add(acc, dec(l.costAmount) ?? ZERO), ZERO);
	// H2-F4: a price-only credit lowers the stock only by the part of the purchase still there; the rest
	// belongs to what had already left, and the header must not count it as "Al almacén".
	const departed = d.lines.reduce((acc, l) => add(acc, (l.creditEffect === 'PRICE' && dec(l.priceCredit?.unabsorbed)) || ZERO), ZERO);
	const toWarehouse = sub(sumOf((s) => s), departed);
	const recoverable = d.taxSummary.filter((t) => t.isRecoverable).reduce((acc, t) => add(acc, dec(t.amount) ?? ZERO), ZERO);
	// A zero carries no sign: "−$ 0,00" reads as a credit that is not there.
	const money = (value: Parameters<typeof formatMoney>[0]) => {
		const amount = typeof value === 'string' ? dec(value) : (value ?? null);
		return `${amount !== null && amount !== ZERO ? sign : ''}${formatMoney(value)}`;
	};

	return (
		<>
			<DrawerTotal label="Costo imputado" value={money(add(sumOf((s) => s), sumOf((s) => !s)))} tone={d.type.sign < 0 ? 'tone.danger.main' : undefined}>
				<Facts
					rows={[
						{ term: 'Al almacén', value: money(toWarehouse) },
						...(isZero(departed) ? [] : [{ term: 'De lo ya consumido', value: money(departed) }]),
						{ term: 'Gasto directo', value: money(sumOf((s) => !s)) },
						{ term: 'IVA recuperable', value: money(recoverable) }
					]}
				/>
			</DrawerTotal>
			{d.lines.map((line) => (
				<DrawerBlock key={line.id} title={`Renglón ${line.position}`}>
					<Stack spacing={0.25}>
						<Typography sx={{ fontWeight: 600, fontSize: 'data' }}>{line.item.name}</Typography>
						<Typography sx={{ fontSize: 'min', color: 'text.secondary' }}>
							{[line.item.code, line.item.trackStock ? 'con stock' : 'sin stock'].filter(Boolean).join(' · ')}
							{line.deliveryNoteLabel ? ` · del ${line.deliveryNoteLabel}` : ''}
						</Typography>
					</Stack>
					<Facts
						rows={[
							{ term: 'En el papel', value: formatQuantity(line.inputQuantity, line.inputLabel ?? line.item.unitSymbol) },
							{ term: 'Cantidad', value: formatQuantity(line.quantity, line.item.unitSymbol) },
							...(line.lineAmount !== null ? [{ term: 'Importe', value: money(line.lineAmount) }] : []),
							...line.taxes.map((t) => ({ term: t.rateName ? `${t.name} ${t.rateName}` : t.name, value: money(t.amount) })),
							...(line.costAmount !== null ? [{ term: 'Costo', value: money(line.costAmount) }] : []),
							...(line.unitCost !== null ? [{ term: 'Costo unitario', value: `${formatUnitCost(line.unitCost)}${line.item.unitSymbol ? ` / ${line.item.unitSymbol}` : ''}` }] : []),
							{ term: 'Destino', value: destination(line) }
						]}
					/>
					{/* A price-only line (delivery J) has its own operation, which moves value and no units. */}
					{line.creditEffect === 'PRICE' && line.priceCredit?.operation ? (
						<LinkCard to={`/item-documents/${line.priceCredit.operation.id}`} title={`Movimiento de stock N.º ${line.priceCredit.operation.number}`} caption="Bonificación: baja el costo, sin mover unidades" />
					) : (
						line.item.trackStock && unitsOperation && (
							<LinkCard to={`/item-documents/${unitsOperation.id}`} title={`Movimiento de stock N.º ${unitsOperation.number}`} caption={formatQuantity(line.quantity, line.item.unitSymbol)} />
						)
					)}
				</DrawerBlock>
			))}
		</>
	);
}

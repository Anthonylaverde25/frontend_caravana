import { Link as RouterLink } from 'react-router';
import { Link } from '@mui/material';
import { FiscalDocumentDetail } from '@/core/fiscal/domain/entities/FiscalDocument';
import { formatDate, formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import { DrawerBlock, DrawerTotal, Facts, LinkCard } from './drawerParts';
import ReadDiscrepanciesBlock from './ReadDiscrepanciesBlock';
import { stockOperationsOf } from '../stockOperations';

import { formatCuit } from '@/core/shared/domain/cuit';
/**
 * "Resumen": the total and its taxes, what the paper is, and what it is tied to. The payment status is
 * left out until the debt with providers is tracked.
 */
export default function SummaryTab({ document: d }: { document: FiscalDocumentDetail }) {
	const credit = d.type.sign < 0;
	const operations = stockOperationsOf(d);
	const sign = credit ? '−' : '';
	const totalLabel = credit ? 'Total acreditado' : d.type.kind === 'DELIVERY_NOTE' ? 'Valor del remito' : 'Total';
	const number = (label: string | null) => label?.split(' ').pop() ?? '';
	const kindOf = (label: string | null) => label?.split(' ').slice(0, -1).join(' ') ?? '';

	return (
		<>
			<DrawerTotal label={totalLabel} value={d.totalAmount === null ? 'Sin precios' : `${sign}${formatMoney(d.totalAmount)}`} tone={credit ? 'tone.danger.main' : undefined}>
				{d.linesAmount !== null && (
					<Facts rows={[{ term: 'Neto', value: `${sign}${formatMoney(d.linesAmount)}` }, ...d.taxSummary.map((t) => ({ term: t.label, value: `${sign}${formatMoney(t.amount)}` }))]} />
				)}
			</DrawerTotal>
			<DrawerBlock title="Comprobante">
				<Facts
					rows={[
						{ term: 'Proveedor', value: <Link component={RouterLink} to={`/partners`}>{d.provider.name}</Link> },
						{ term: 'CUIT', value: <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{d.provider.cuit ? formatCuit(d.provider.cuit) : '—'}</span> },
						{ term: 'Tipo', value: d.type.name },
						...(d.type.afipCode ? [{ term: 'Código', value: d.type.afipCode }] : []),
						{ term: 'Emisión', value: formatDate(d.issuedAt) },
						{ term: 'Estado', value: d.status === 'VOIDED' ? `Anulado el ${formatDate(d.voidedAt)}` : (d.deliveryNoteStatus?.label ?? 'Registrado') }
					]}
				/>
			</DrawerBlock>
			<ReadDiscrepanciesBlock document={d} />
			{d.creditedInvoices.length > 0 && (
				<DrawerBlock title="Acredita">
					{d.creditedInvoices.map((c) => (
						<LinkCard key={c.id} to={`/fiscal-documents/${c.id}`} title={<>{kindOf(c.label)} <span style={{ fontVariantNumeric: 'tabular-nums' }}>{number(c.label)}</span></>} />
					))}
				</DrawerBlock>
			)}
			{d.invoicedBy && (
				<DrawerBlock title="Facturado en">
					<LinkCard to={`/fiscal-documents/${d.invoicedBy.id}`} title={d.invoicedBy.label} />
				</DrawerBlock>
			)}
			{d.deliveryNotes.length > 0 && (
				<DrawerBlock title="Remitos">
					{d.deliveryNotes.map((n) => (
						<LinkCard key={n.id} to={`/fiscal-documents/${n.id}`} title={n.label} caption={`${formatDate(n.issuedAt)} · ${n.isValued ? 'con precios' : 'sin precios'}`} />
					))}
				</DrawerBlock>
			)}
			{operations.length > 0 && (
				<DrawerBlock title={operations.length === 1 ? 'Movimiento de stock' : 'Movimientos de stock'}>
					{operations.map((o) => (
						<LinkCard key={o.id} to={`/item-documents/${o.id}`} title={`N.º ${o.number}`} caption={o.caption} />
					))}
				</DrawerBlock>
			)}
			{d.discrepancies && d.discrepancies.open + d.discrepancies.resolved > 0 && (
				<DrawerBlock title="Diferencias con remitos">
					<Facts rows={[{ term: 'Abiertas', value: d.discrepancies.open }, { term: 'Resueltas', value: d.discrepancies.resolved }]} />
				</DrawerBlock>
			)}
			{d.status === 'VOIDED' && d.voidReason && (
				<DrawerBlock title="Anulación">
					<Facts rows={[{ term: 'Motivo', value: d.voidReason }]} />
				</DrawerBlock>
			)}
		</>
	);
}

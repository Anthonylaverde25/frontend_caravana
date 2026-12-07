import { FiscalDocumentDetail, ReadDiscrepancy } from '@/core/fiscal/domain/entities/FiscalDocument';
import { formatCuit } from '@/core/shared/domain/cuit';
import { formatDate } from '@/core/stock/domain/rules/quantityFormat';
import { DrawerBlock, Facts } from './drawerParts';

const LABEL: Record<ReadDiscrepancy['field'], string> = {
	type: 'Tipo',
	point_of_sale: 'Punto de venta',
	number: 'Número',
	issued_at: 'Emisión',
	issuer_cuit: 'CUIT del emisor'
};

const shown = (field: ReadDiscrepancy['field'], value: string | null): string => {
	if (value === null) return '—';

	if (field === 'issued_at') return formatDate(value);

	return field === 'issuer_cuit' ? formatCuit(value) : value;
};

/**
 * "Al cargar" (Delivery H, D8): the header fields whose printed value and ARCA QR disagreed when the
 * paper was read, what each said and what was registered.
 */
export default function ReadDiscrepanciesBlock({ document: d }: { document: FiscalDocumentDetail }) {
	if (d.readDiscrepancies.length === 0) return null;

	return (
		<DrawerBlock title="Al cargar: el papel y su QR no coincidían">
			<Facts
				rows={d.readDiscrepancies.map((r) => ({
					term: LABEL[r.field],
					value: `Impreso ${shown(r.field, r.printed)} · QR ${shown(r.field, r.qr)} → se registró ${shown(r.field, r.chosen)}`
				}))}
			/>
		</DrawerBlock>
	);
}

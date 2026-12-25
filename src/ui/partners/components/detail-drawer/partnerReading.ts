import type { DrawerReading } from '@/components/detail-drawer/DrawerHero';
import { daysAgo } from '@/components/detail-drawer/daysAgo';
import type { Partner } from '@/core/partners/domain/entities/Partner';
import { formatDate, formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import type { PartnerActivity } from './usePartnerActivity';

/** "SR" for "Veterinaria San Roque S.R.L.": the initials of its short name, without the company type. */
export function partnerInitials(partner: Partner): string {
	const words = (partner.commercial_name || partner.name)
		.split(/\s+/)
		.filter((word) => /^\p{L}{3,}/u.test(word) && !word.includes('.'));

	return words
		.slice(-2)
		.map((word) => word[0].toUpperCase())
		.join('');
}

const heads = (count: number) => `${count.toLocaleString('es-AR')} ${count === 1 ? 'cabeza' : 'cabezas'}`;

/** The one figure of the partner: what was bought from it, or the head that came in or left with it. */
function mainFigure(activity: PartnerActivity): Pick<DrawerReading, 'figure' | 'caption'> {
	const { status, documentsCount, documentsTotal, headsIn, headsOut } = activity;

	if (status === 'loading') return { figure: 'Cargando…' };

	if (status === 'error') return { figure: 'Sin datos', caption: 'no se pudieron leer sus movimientos' };

	if (documentsTotal !== null) {
		return { figure: formatMoney(documentsTotal), caption: 'comprado' };
	}

	if (headsIn > 0) return { figure: heads(headsIn), caption: headsIn === 1 ? 'ingresada' : 'ingresadas' };

	if (headsOut > 0) return { figure: heads(headsOut), caption: headsOut === 1 ? 'vendida' : 'vendidas' };

	if (documentsCount > 0) {
		return {
			figure: `${documentsCount} ${documentsCount === 1 ? 'comprobante' : 'comprobantes'}`,
			caption: 'sin importe'
		};
	}

	return { figure: 'Sin movimientos', caption: 'todavía' };
}

/** How the drawer tells a partner. It has no state of its own: only one switched off turns grey. */
export function partnerReading(partner: Partner, activity: PartnerActivity): DrawerReading {
	const { documentsCount, orders, lastOn } = activity;
	const figures = [
		...(documentsCount > 0 ? [{ label: 'Comprobantes', value: documentsCount.toLocaleString('es-AR') }] : []),
		...(orders.length > 0 ? [{ label: 'Órdenes', value: orders.length.toLocaleString('es-AR') }] : []),
		...(lastOn ? [{ label: 'Último movimiento', value: formatDate(lastOn), unit: daysAgo(lastOn) }] : [])
	];

	return {
		tone: partner.is_active ? 'primary' : 'neutral',
		...mainFigure(activity),
		lines: partner.is_active ? [] : [{ icon: 'heroicons-outline:no-symbol', text: 'Inactivo' }],
		figures
	};
}

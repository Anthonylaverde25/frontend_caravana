export { formatDate, formatDateTime } from '@/ui/transfer-orders/components/transferOrderFormat';

const kgFormat = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });
const moneyFormat = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 2 });

export const formatKg = (value: number | null | undefined): string =>
	value == null ? '—' : `${kgFormat.format(value)} kg`;

export const formatMoney = (value: number | null | undefined): string =>
	value == null ? '—' : moneyFormat.format(value);

/** E7: kg × $/kg when both are there, rounded like the server does. */
export const lineAmount = (weightKg: number | null, pricePerKg: number | null): number | null =>
	weightKg != null && pricePerKg != null ? Math.round(weightKg * pricePerKg * 100) / 100 : null;

export const localToday = (): string => {
	const now = new Date();

	return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

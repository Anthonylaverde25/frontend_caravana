import { PaddockKind } from '../entities/Paddock';

export const PADDOCK_KIND_LABEL: Record<PaddockKind, string> = {
	PASTURE: 'Potrero',
	PEN: 'Corral'
};

/** Today in the browser's calendar, Y-m-d: the default date of a move. */
export function todayIso(): string {
	const now = new Date();
	const pad = (n: number) => String(n).padStart(2, '0');
	return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Whole days from a Y-m-d date to today. */
export function daysSince(date: string): number {
	const [y, m, d] = date.split('-').map(Number);
	const from = Date.UTC(y, m - 1, d);
	const [ty, tm, td] = todayIso().split('-').map(Number);
	return Math.max(0, Math.round((Date.UTC(ty, tm - 1, td) - from) / 86_400_000));
}

export function daysLabel(days: number): string {
	return days === 1 ? '1 día' : `${days} días`;
}

/** How long a batch has been somewhere: "desde hoy" on its first day. */
export function sinceLabel(days: number): string {
	return days === 0 ? 'desde hoy' : daysLabel(days);
}

/** "120 ha", "12,5 ha": the area as the field reads it, never "120.00". */
export function formatHa(area: string | null): string | null {
	if (area === null || area === '') return null;
	const value = Number(area);
	return Number.isFinite(value) ? `${value.toLocaleString('es-AR', { maximumFractionDigits: 2 })} ha` : null;
}

/** "12/03/2026" from "2026-03-12". */
export function formatDate(date: string | null): string {
	if (!date) return '—';
	const [y, m, d] = date.split('-');
	return `${d}/${m}/${y}`;
}

import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { formatHa, sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';

/** "100 ha · 0,54 cab/ha · 20 días" or "Corral · 60 días": a paddock in one line. */
export function paddockMeta(paddock: PaddockOccupancy): string {
	const area = paddock.kind === 'PEN' ? 'Corral' : formatHa(paddock.areaHa);
	const load = paddock.headsPerHa !== null ? `${paddock.headsPerHa.toLocaleString('es-AR')} cab/ha` : null;
	const time = paddock.isOccupied
		? sinceLabel(paddock.daysOccupied ?? 0)
		: paddock.daysResting !== null
			? `descansa ${sinceLabel(paddock.daysResting)}`
			: 'sin uso registrado';
	return [area, load, time].filter(Boolean).join(' · ');
}

/** No weighing yet is "no figure", never "0 kg". */
export function kgLabel(value: number | null | undefined): string {
	return value ? `${Math.round(value).toLocaleString('es-AR')} kg` : '—';
}

/** Case- and accent-insensitive match, so "recria" finds "Recría". */
export function matches(text: string, query: string): boolean {
	const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
	return fold(text).includes(fold(query));
}

/** The labelled buttons of a sheet header. */
export const sheetButtonSx = {
	height: 34,
	px: 1.5,
	fontSize: '0.8125rem',
	fontWeight: 600,
	textTransform: 'none',
	borderRadius: '6px',
	color: 'text.primary',
	bgcolor: 'background.paper',
	borderColor: 'grey.300',
	'&:hover': { bgcolor: 'action.hover', borderColor: 'grey.400' }
} as const;

/** The breeding action of a sheet (start a service, let the bulls out): the same button, tinted green. */
export const sheetBreedingButtonSx = {
	...sheetButtonSx,
	color: 'success.dark',
	bgcolor: 'rgba(34, 197, 94, 0.1)',
	borderColor: 'rgba(34, 197, 94, 0.45)',
	'&:hover': { bgcolor: 'rgba(34, 197, 94, 0.16)', borderColor: 'rgba(34, 197, 94, 0.6)' }
} as const;

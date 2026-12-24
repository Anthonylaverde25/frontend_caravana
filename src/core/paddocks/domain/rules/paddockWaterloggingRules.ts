import type { Paddock } from '../entities/Paddock';
import type { PaddockOccupancy } from '../entities/PaddockOccupancy';
import type { PaddockWaterlogging, WaterloggingExtent } from '../entities/PaddockWaterlogging';
import { daysLabel, daysSince, formatDate, formatHa } from './paddockRules';

export const WATERLOGGING_EXTENTS: WaterloggingExtent[] = ['PARTIAL', 'TOTAL'];

export const EXTENT_LABEL: Record<WaterloggingExtent, string> = { PARTIAL: 'Una parte', TOTAL: 'Todo el potrero' };

export const EXTENT_HELP: Record<WaterloggingExtent, string> = {
	PARTIAL: 'Hay un sector con agua y otro seco.',
	TOTAL: 'No quedó ningún sector seco.'
};

/** "Anegado", or "Anegado en parte". */
export const waterLabel = ({ extent }: Pick<PaddockWaterlogging, 'extent'>): string =>
	extent === 'TOTAL' ? 'Anegado' : 'Anegado en parte';

const bare = (areaHa: string) => (formatHa(areaHa) ?? '').replace(' ha', '');

/** "30 de 80 ha con agua", "30 ha con agua" in a paddock with no surface; null without hectares. */
export function waterArea(water: PaddockWaterlogging, paddockHa: string | null): string | null {
	if (water.areaHa === null) return null;

	return paddockHa === null
		? `${formatHa(water.areaHa)} con agua`
		: `${bare(water.areaHa)} de ${formatHa(paddockHa)} con agua`;
}

/** Hectares left dry by a waterlogging of a part; null when they are not known or none is left. */
export function dryHectares(water: PaddockWaterlogging | null, paddockHa: string | null): number | null {
	if (!water || water.extent === 'TOTAL' || water.areaHa === null || paddockHa === null) return null;

	const dry = Number(paddockHa) - Number(water.areaHa);

	return dry > 0 ? dry : null;
}

/** "Desde hoy", "Desde el 15/12/2026, hace 8 días". */
export const waterSince = ({ startedOn, days }: PaddockWaterlogging): string =>
	days === 0 ? 'Desde hoy' : `Desde el ${formatDate(startedOn)}, hace ${daysLabel(days)}`;

/** The water of a day in the past counts only if it was already there; the ones that ended are told by the backend. */
export const waterOn = (water: PaddockWaterlogging | null | undefined, daysAgo: number): PaddockWaterlogging | null =>
	water && daysSince(water.startedOn) >= daysAgo ? water : null;

/** The same words as the backend's warning, so a move does not tell it twice. */
export function waterNotice({ name, areaHa }: Pick<Paddock, 'name' | 'areaHa'>, water: PaddockWaterlogging): string {
	const since = formatDate(water.startedOn);

	if (water.extent === 'TOTAL') return `${name} está totalmente anegado, desde el ${since}.`;

	const area = waterArea(water, areaHa);

	return `${name} está anegado en parte, desde el ${since}${area ? `: ${area}` : ''}.`;
}

export const MONTHS = [
	'enero',
	'febrero',
	'marzo',
	'abril',
	'mayo',
	'junio',
	'julio',
	'agosto',
	'septiembre',
	'octubre',
	'noviembre',
	'diciembre'
];

type Watered = Pick<PaddockOccupancy, 'waterlogging' | 'waterloggingTendency'>;

/** "Se anegó 3 veces desde mayo de 2025, unos 20 días cada vez"; null with no more than the current one. */
function historyLabel({ waterlogging, waterloggingTendency: tendency }: Watered): string | null {
	if (!tendency?.firstOn || tendency.times === 0 || (tendency.times === 1 && waterlogging)) return null;

	const [year, month] = tendency.firstOn.split('-').map(Number);
	const when = `${MONTHS[month - 1]} de ${year}`;
	const lasted = tendency.averageDays;

	if (tendency.times === 1) return `Se anegó 1 vez, en ${when}${lasted === null ? '' : `, ${daysLabel(lasted)}`}`;

	return `Se anegó ${tendency.times} veces desde ${when}${lasted === null ? '' : `, unos ${daysLabel(lasted)} cada vez`}`;
}

/** What to expect of the paddock: its history or, when it was never recorded, its low land. */
export function waterTendencyLabel(paddock: Watered): string | null {
	const tendency = paddock.waterloggingTendency;

	if (!tendency) return null;

	if (tendency.times > 0 || !tendency.hasLowland) return historyLabel(paddock);

	return tendency.lowlandPercent === null
		? 'Es probable que se anegue: tiene bajos'
		: `Es probable que se anegue: ${tendency.lowlandPercent} % es bajo`;
}

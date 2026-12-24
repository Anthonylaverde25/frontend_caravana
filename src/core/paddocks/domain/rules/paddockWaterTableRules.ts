import type { PaddockWaterTableReading } from '../entities/PaddockWaterTable';
import type { PaddockWaterTableSalinity } from '../entities/PaddockWaterTableSalinity';
import { daysLabel, formatDate } from './paddockRules';

const twoDecimals = (value: string): string =>
	Number(value).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** "2,35 m". */
export const formatDepth = (depthM: string): string => `${twoDecimals(depthM)} m`;

/** "1,80 dS/m". */
export const formatSalinity = (salinityDsM: string): string => `${twoDecimals(salinityDsM)} dS/m`;

/** "Salinidad 1,80 dS/m (poca sal), del 06/11/2026". */
export const salinityLabel = ({ salinityDsM, levelLabel, sampledOn }: PaddockWaterTableSalinity): string =>
	`Salinidad ${formatSalinity(salinityDsM)} (${levelLabel.toLocaleLowerCase('es')}), del ${formatDate(sampledOn)}`;

/** "A 2,35 m", or "En la superficie". */
export const waterTableLabel = ({ depthM }: Pick<PaddockWaterTableReading, 'depthM'>): string =>
	Number(depthM) === 0 ? 'En la superficie' : `A ${formatDepth(depthM)}`;

/** "Subió 40 cm", "Bajó 15 cm", "Sin cambio"; null in the first reading. */
export function waterTableChange({ riseCm }: Pick<PaddockWaterTableReading, 'riseCm'>): string | null {
	if (riseCm === null) return null;

	if (riseCm === 0) return 'Sin cambio';

	return riseCm > 0 ? `Subió ${riseCm} cm` : `Bajó ${-riseCm} cm`;
}

/** Under these centimetres a difference says nothing: it is within how the depth is measured by hand. */
const STEADY_CM = 10;
const DAY = 86_400_000;

const daysBetween = (from: string, to: string): number =>
	Math.round((Date.parse(to.slice(0, 10)) - Date.parse(from.slice(0, 10))) / DAY);

const lapse = (days: number): string => (days < 45 ? daysLabel(days) : `${Math.round(days / 30.4)} meses`);

/** What the water table has been doing up to the last reading: "La napa subió 80 cm en 2 meses". */
export function waterTableTrend(readings: Pick<PaddockWaterTableReading, 'measuredOn' | 'depthM'>[]): string | null {
	const [last, ...before] = [...readings].sort((a, b) => b.measuredOn.localeCompare(a.measuredOn));

	if (before.length === 0) return null;

	let direction = 0;
	let furthest = 0;
	let since = last.measuredOn;

	// Backwards until it turned around; a turn too small to mean anything does not cut the run.
	for (const reading of before) {
		const rise = Math.round((Number(reading.depthM) - Number(last.depthM)) * 100);

		if (direction === 0 && Math.abs(rise) >= STEADY_CM) direction = Math.sign(rise);

		if (direction !== 0 && rise * direction > furthest) {
			furthest = rise * direction;
			since = reading.measuredOn;
		} else if (direction !== 0 && furthest - rise * direction >= STEADY_CM) break;
	}

	if (direction === 0) return 'La napa casi no cambió';

	return `La napa ${direction > 0 ? 'subió' : 'bajó'} ${furthest} cm en ${lapse(daysBetween(since, last.measuredOn))}`;
}

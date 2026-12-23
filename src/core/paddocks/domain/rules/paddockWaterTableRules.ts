import type { PaddockWaterTableReading } from '../entities/PaddockWaterTable';
import type { PaddockWaterTableSalinity } from '../entities/PaddockWaterTableSalinity';
import { formatDate } from './paddockRules';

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

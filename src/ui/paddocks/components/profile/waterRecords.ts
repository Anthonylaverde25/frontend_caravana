import type { PaddockWaterlogging } from '@/core/paddocks/domain/entities/PaddockWaterlogging';
import type { PaddockWaterTableReading } from '@/core/paddocks/domain/entities/PaddockWaterTable';
import type { PaddockWaterTableSalinity } from '@/core/paddocks/domain/entities/PaddockWaterTableSalinity';
import { daysLabel, formatDate, formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { formatDepth, formatSalinity, waterTableChange } from '@/core/paddocks/domain/rules/paddockWaterTableRules';

export type WaterRecordKind = 'FLOOD' | 'DEPTH' | 'SALINITY';

export const WATER_RECORD_LABEL: Record<WaterRecordKind, string> = {
	FLOOD: 'Anegamiento',
	DEPTH: 'Napa',
	SALINITY: 'Salinidad'
};

const FIRST = 'Primera medición';

/** One thing recorded about the water, whatever it was, told the same way. */
export type WaterRecord = { key: string; day: string; value: string; detail: string; notes: string | null } & (
	| { kind: 'FLOOD'; source: PaddockWaterlogging }
	| { kind: 'DEPTH'; source: PaddockWaterTableReading }
	| { kind: 'SALINITY'; source: PaddockWaterTableSalinity }
);

/** A note that only repeats what is already told is left out. */
const ownNote = (notes: string | null, detail: string): string | null => (notes === detail ? null : notes);

function floodRecord(water: PaddockWaterlogging, paddockHa: string | null): WaterRecord {
	const total = water.extent === 'TOTAL';
	const area = formatHa(total ? paddockHa : water.areaHa);
	const extent = total ? 'Todo el potrero' : 'Una parte';
	const lasted = water.endedOn
		? `${daysLabel(water.days)}, hasta el ${formatDate(water.endedOn)}`
		: water.days === 0
			? 'Empezó hoy'
			: `Sigue, lleva ${daysLabel(water.days)}`;

	return {
		key: `flood-${water.id}`,
		kind: 'FLOOD',
		source: water,
		day: water.startedOn,
		value: area ?? extent,
		detail: lasted,
		notes: [total && area ? extent : null, water.notes].filter(Boolean).join('. ') || null
	};
}

/** Everything recorded about the water of a paddock on one list, newest first. */
export function waterRecords(
	waterloggings: PaddockWaterlogging[],
	readings: PaddockWaterTableReading[],
	samples: PaddockWaterTableSalinity[],
	paddockHa: string | null
): WaterRecord[] {
	const records: WaterRecord[] = [
		...waterloggings.map((water) => floodRecord(water, paddockHa)),
		...readings.map((reading) => ({
			key: `depth-${reading.id}`,
			kind: 'DEPTH' as const,
			source: reading,
			day: reading.measuredOn,
			value: formatDepth(reading.depthM),
			detail: waterTableChange(reading) ?? FIRST,
			notes: ownNote(reading.notes, waterTableChange(reading) ?? FIRST)
		})),
		...samples.map((sample) => ({
			key: `salinity-${sample.id}`,
			kind: 'SALINITY' as const,
			source: sample,
			day: sample.sampledOn,
			value: formatSalinity(sample.salinityDsM),
			detail: sample.levelLabel,
			notes: ownNote(sample.notes, sample.levelLabel)
		}))
	];

	return records.sort((a, b) => b.day.localeCompare(a.day));
}

import type { CaravanDatasheet } from '@/core/caravans/domain/entities/CaravanDatasheet';
import { datasheetFilename } from './caravanDatasheetFormatters';
import { appendHeaderAndIdentityCsv, appendWeightsAndReproductionCsv } from './caravanDatasheetCsvCoreSections';
import { appendHealthLineageTraceabilityCsv } from './caravanDatasheetCsvExtraSections';

export type CsvCell = string | number | boolean | null | undefined;

function escapeCsvCell(value: CsvCell): string {
	if (value === null || value === undefined) return '""';

	return `"${String(value).replace(/"/g, '""')}"`;
}

export function rowLine(cells: CsvCell[]): string {
	return cells.map(escapeCsvCell).join(',');
}

export function pushSection(lines: string[], title: string): void {
	if (lines.length > 0) lines.push('');

	lines.push(rowLine([`[${title}]`]));
}

export function buildCaravanDatasheetCsv(ds: CaravanDatasheet): string {
	const lines: string[] = [];

	appendHeaderAndIdentityCsv(lines, ds);
	appendWeightsAndReproductionCsv(lines, ds);
	appendHealthLineageTraceabilityCsv(lines, ds);

	return `\uFEFF${lines.join('\r\n')}`;
}

export function downloadCaravanDatasheetCsv(datasheet: CaravanDatasheet): void {
	const csv = buildCaravanDatasheetCsv(datasheet);
	const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = datasheetFilename(datasheet, 'csv');
	link.click();
	URL.revokeObjectURL(url);
}

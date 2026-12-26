import type { Tor01Metadata, WorkTemplateScanRow } from '../entities/TroopSheet';
import { type SheetChecks, validationOf } from './sheetChecks';

const today = () => new Date().toISOString().slice(0, 10);

const numberOrNull = (value: unknown) => (value !== '' && value !== null ? parseFloat(String(value)) : null);
const textOrNull = (value: unknown) => (value ? String(value).trim() : null);

/** The examination as the server records it: the rows without a tag stay out. */
export const toTor01Payload = (metadata: Tor01Metadata, rows: WorkTemplateScanRow[]) => ({
	evaluation_date: metadata.evaluation_date || today(),
	veterinarian_name: metadata.veterinarian_name || null,
	veterinarian_license: metadata.veterinarian_license || null,
	sample_round: metadata.sample_round || 1,
	rows: rows
		.filter((r) => r.caravana.trim() !== '')
		.map((r) => ({
			caravana: r.caravana.trim(),
			ce_cm: numberOrNull(r.ce_cm),
			bcs: numberOrNull(r.bcs),
			libido: textOrNull(r.libido),
			aplomos: textOrNull(r.aplomos),
			scrape_collected: Boolean(r.scrape_collected),
			scrape_tube: textOrNull(r.scrape_tube),
			serology_collected: Boolean(r.serology_collected),
			serology_tube: textOrNull(r.serology_tube),
			physical_verdict: r.physical_verdict ? String(r.physical_verdict).trim() : 'A',
			observations: textOrNull(r.observations)
		}))
});

/** Below this scrotal circumference (cm) a bull is warned about (Carrillo's minimum). */
const MIN_CIRCUMFERENCE = 28;

/** What blocks or warns a TOR-01 load before it is sent. */
export const checkTor01 = (rows: WorkTemplateScanRow[]): SheetChecks => {
	const errors: string[] = [];
	const warnings: string[] = [];
	const tagged = rows.filter((r) => r.caravana.trim() !== '').length;

	if (rows.length === 0) {
		errors.push('Sin toros registrados en la planilla');
	} else {
		if (tagged < rows.length) errors.push(`${rows.length - tagged} toro(s) sin identificación de caravana`);

		const small = rows.filter(
			(r) => r.ce_cm !== '' && r.ce_cm !== null && Number(r.ce_cm) < MIN_CIRCUMFERENCE
		).length;

		if (small > 0) warnings.push(`${small} toro(s) con CE < 28 cm (umbral mínimo Carrillo)`);

		const untaggedScrapes = rows.filter((r) => r.scrape_collected && !r.scrape_tube?.trim()).length;

		if (untaggedScrapes > 0) warnings.push(`${untaggedScrapes} muestra(s) de raspaje sin N° de tubo`);
	}

	return validationOf(errors, warnings, tagged);
};

const SAMPLES = {
	scrape: { taken: 'scrape_collected', tube: 'scrape_tube', prefix: 'R' },
	serology: { taken: 'serology_collected', tube: 'serology_tube', prefix: 'S' }
} as const;

/** Marks a sample as taken on every bull, numbering the tubes that have none. */
export const withSampleTaken = (rows: WorkTemplateScanRow[], sample: keyof typeof SAMPLES): WorkTemplateScanRow[] => {
	const { taken, tube, prefix } = SAMPLES[sample];

	return rows.map((r, index) => ({
		...r,
		[taken]: true,
		[tube]: r[tube] || `${prefix}-${String(index + 1).padStart(2, '0')}`
	}));
};

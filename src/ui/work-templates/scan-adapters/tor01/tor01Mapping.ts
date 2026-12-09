import type { Tor01Metadata, WorkTemplateScanRow } from '../../components/scan/types';
import type { SimulationPreset } from '../../components/scan/simulation/types';
import { normalizeDateForInput } from '../../utils/normalizeDateForInput';
import type { IdentifyResponse } from '../types';

const today = () => new Date().toISOString().slice(0, 10);
const pad = (n: number) => String(n).padStart(2, '0');

export const emptyTor01Metadata = (): Tor01Metadata => ({
	farm_name: '',
	renspa: '',
	veterinarian_name: '',
	veterinarian_license: '',
	sample_round: 1,
	evaluation_date: today()
});

/** A sample counts as taken when the sheet marks it (SI, X, a tick) or carries its tube number. */
const sampleTaken = (mark: unknown, tube: unknown) =>
	mark === true ||
	String(mark).toUpperCase().includes('SI') ||
	String(mark).toUpperCase().includes('X') ||
	Boolean(tube);

/** Header and bulls of a TOR-01 page as the AI read them. */
export const tor01FromReading = (response: IdentifyResponse) => {
	const context = response.context || {};
	const mappedRows = response.data?.[0]?.mapped_rows ?? [];

	const metadata: Tor01Metadata = {
		farm_name: context.farm_name || context.establishment || context.establecimiento || '',
		renspa: context.renspa || context.provider_renspa || '',
		veterinarian_name: context.veterinarian_name || context.veterinarian || context.veterinario || '',
		veterinarian_license: context.veterinarian_license || context.matricula || '',
		sample_round: context.sample_round ? Number(context.sample_round) : 1,
		evaluation_date: normalizeDateForInput(context.evaluation_date || context.entry_date || context.fecha)
	};

	const rows: WorkTemplateScanRow[] = mappedRows.map((r, idx) => {
		const scrapeTaken = sampleTaken(r.scrape_collected?.value, r.scrape_tube?.value);
		const seroTaken = sampleTaken(r.serology_collected?.value, r.serology_tube?.value);

		return {
			id: idx + 1,
			caravana: r.caravana?.value || r.identification?.value || '',
			ce_cm: r.ce_cm?.value || r.ce?.value || '',
			bcs: r.bcs?.value || r.bcs_score?.value || r.cc?.value || '',
			libido: r.libido?.value || 'MEDIA',
			aplomos: r.aplomos?.value || 'Correctos',
			scrape_collected: scrapeTaken,
			scrape_tube: r.scrape_tube?.value || (scrapeTaken ? `R-${pad(idx + 1)}` : ''),
			serology_collected: seroTaken,
			serology_tube: r.serology_tube?.value || (seroTaken ? `S-${pad(idx + 1)}` : ''),
			physical_verdict: r.physical_verdict?.value || r.verdict?.value || 'A',
			observations: r.observations?.value || '',
			confidence: r.caravana?.confidence ?? r.identification?.confidence ?? 0.95
		};
	});

	return { metadata, rows };
};

export const tor01FromSimulation = (preset: SimulationPreset): Tor01Metadata => ({
	farm_name: preset.context.farm_name || '',
	renspa: preset.context.renspa || '',
	veterinarian_name: preset.context.veterinarian_name || '',
	veterinarian_license: preset.context.veterinarian_license || '',
	sample_round: preset.context.sample_round || 1,
	evaluation_date: preset.context.evaluation_date || today()
});

/** A bull added by hand, numbered after the last one, with both samples taken. */
export const newTor01Row = (position: number): WorkTemplateScanRow => ({
	id: Date.now(),
	caravana: `TR-${String(position).padStart(3, '0')}`,
	ce_cm: 35.0,
	bcs: 3.5,
	libido: 'MEDIA',
	aplomos: 'Correctos',
	scrape_collected: true,
	scrape_tube: `R-${pad(position)}`,
	serology_collected: true,
	serology_tube: `S-${pad(position)}`,
	physical_verdict: 'A',
	observations: '',
	confidence: 1.0
});

const numberOrNull = (value: unknown) => (value !== '' && value !== null ? parseFloat(String(value)) : null);
const textOrNull = (value: unknown) => (value ? String(value).trim() : null);

/** Body of POST /work-templates/tor-01/process. */
export const tor01Payload = (metadata: Tor01Metadata, rows: WorkTemplateScanRow[]) => ({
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

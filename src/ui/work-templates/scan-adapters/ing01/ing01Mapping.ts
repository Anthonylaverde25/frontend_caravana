import type { WorkTemplateScanRow } from '../../components/scan/types';
import type { Ing01Metadata } from '../../components/scan/ing01/ScanIng01MetadataHeader';
import type { SimulationPreset } from '../../components/scan/simulation/types';
import { normalizeDateForInput } from '../../utils/normalizeDateForInput';
import type { IdentifyResponse } from '../types';

const today = () => new Date().toISOString().slice(0, 10);

export const emptyIng01Metadata = (): Ing01Metadata => ({
	batchName: '',
	activityName: '',
	entryDate: today(),
	providerCuit: '',
	providerRenspa: '',
	guiaDte: ''
});

/** Header and rows of an ING-01 page as the AI read them. */
export const ing01FromReading = (response: IdentifyResponse) => {
	const context = response.context || {};
	const mappedRows = response.data?.[0]?.mapped_rows ?? [];

	const metadata: Ing01Metadata = {
		batchName: context.lote || context.own_batch_name || context.alias || '',
		activityName: context.activity || context.actividad || context.activity_name || '',
		entryDate: normalizeDateForInput(context.entry_date || context.fecha),
		providerCuit: context.provider_cuit || context.cuit || '',
		providerRenspa: context.provider_renspa || context.renspa || '',
		guiaDte: context.guia_dte || context.dte || context.service_order_code || ''
	};

	const rows: WorkTemplateScanRow[] = mappedRows.map((r, idx) => ({
		id: idx + 1,
		caravana: r.identification?.value || r.caravana?.value || '',
		category: r.category?.value || '',
		sex: r.sex?.value || 'M',
		breed: r.breed?.value || '',
		teeth: r.teeth?.value ?? '',
		entry_weight: r.entry_weight?.value || r.weight?.value || '',
		observations: r.observations?.value || '',
		confidence: r.identification?.confidence ?? 0.95
	}));

	return { metadata, rows };
};

/** Header of a generic simulation (ING-01, REP-01, REP-02, MON-01, OP-01, OP-02). */
export const ing01FromSimulation = (preset: SimulationPreset): Ing01Metadata => ({
	batchName: preset.context.batch_name || preset.context.lote || `LOTE-${preset.templateCode}`,
	activityName: preset.context.activity_name || preset.context.service_type || 'CRIA',
	entryDate: preset.context.entry_date || preset.context.fecha || today(),
	providerCuit: preset.context.provider_cuit || preset.context.cuit || '30-71234567-9',
	providerRenspa: preset.context.provider_renspa || preset.context.renspa || '02.123.4.56789/00',
	guiaDte: preset.context.guia_dte || 'DTE-884920'
});

/** Body of POST /work-templates/ing-01/process. */
export const ing01Payload = (metadata: Ing01Metadata, rows: WorkTemplateScanRow[]) => ({
	batch_name: metadata.batchName || 'LOTE INGRESO',
	activity: metadata.activityName || null,
	entry_date: metadata.entryDate || today(),
	provider_cuit: metadata.providerCuit || null,
	provider_renspa: metadata.providerRenspa || null,
	guia_dte: metadata.guiaDte || null,
	caravans: rows
		.filter((r) => r.caravana.trim() !== '')
		.map((r) => ({
			caravana: r.caravana.trim(),
			category: r.category ? r.category.trim() : null,
			sex: r.sex ? r.sex.trim() : null,
			breed: r.breed ? r.breed.trim() : null,
			teeth: r.teeth !== '' && r.teeth !== null ? parseInt(String(r.teeth), 10) : null,
			entry_weight: r.entry_weight !== '' && r.entry_weight !== null ? parseFloat(String(r.entry_weight)) : null,
			observations: r.observations ? r.observations.trim() : null
		}))
});

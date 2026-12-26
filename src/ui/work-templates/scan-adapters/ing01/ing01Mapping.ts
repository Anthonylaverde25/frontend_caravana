import type { Ing01Metadata, WorkTemplateScanRow } from '@/core/work-templates/domain/entities/TroopSheet';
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

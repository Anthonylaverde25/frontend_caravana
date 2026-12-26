import type { SimulationPreset } from '../../components/scan/simulation/types';
import { generateSimulationSvg } from '../../components/scan/simulation/simulationSvgGenerator';
import { pageFromIdentifyResponse, type useCact01Pages } from '../../hooks/useCact01Pages';
import type { ReadRecord } from '../types';

type Cact01State = ReturnType<typeof useCact01Pages>;

/**
 * A simulated row in the same shape the microservice returns, so the simulation exercises the real
 * extraction path — including the "row cell wins, header is the default" rule.
 */
const simulatedRow = (r: ReadRecord) => ({
	caravana: { value: r.caravana, confidence: 0.97 },
	peso_actual: { value: String(r.peso_actual ?? ''), confidence: 0.93 },
	sexo: { value: r.sexo ?? '', confidence: 0.96 },
	categoria: { value: r.categoria ?? '', confidence: 0.92 },
	dientes: { value: r.dientes ?? '', confidence: 0.9 },
	lote_destino: { value: r.lote_destino ?? '', confidence: 0.9 },
	// One handwritten letter: the lowest confidence on the sheet, and deliberately so.
	manejo: { value: r.manejo ?? '', confidence: 0.82 },
	cs_nueva: { value: r.cs_nueva ?? '', confidence: 0.86 },
	observations: { value: r.observations ?? '', confidence: 0.88 }
});

/**
 * Loads a CACT-01 preset, one or two pages. The REPAIR_ERROR preset is a sheet built to fail: its
 * repair screen opens when the real 422 comes back from confirming it, not before.
 */
export const loadCact01Simulation = (cact01: Cact01State, preset: SimulationPreset, svgUrl: string) => {
	const page = (context: ReadRecord, rows: ReadRecord[], fileName: string, svg: string) =>
		pageFromIdentifyResponse({ context, data: [{ mapped_rows: rows.map(simulatedRow) }] }, fileName, svg);

	if (preset.pages && preset.pages.length > 0) {
		const [first, second] = preset.pages;
		cact01.startWith(page(first.metadata, first.rows, first.fileName, svgUrl));

		if (second) {
			const secondSvg = generateSimulationSvg(preset, 2, preset.pages.length);
			cact01.addPage(page(second.metadata, second.rows, second.fileName, secondSvg));
		}

		return;
	}

	cact01.startWith(page(preset.context, preset.rows, `simulacion-${preset.templateCode.toLowerCase()}.svg`, svgUrl));
};

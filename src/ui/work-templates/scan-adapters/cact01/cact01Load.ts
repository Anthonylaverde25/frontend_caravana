import type { SimulationPreset } from '../../components/scan/simulation/types';
import { generateSimulationSvg } from '../../components/scan/simulation/simulationSvgGenerator';
import { pageFromIdentifyResponse, type useCact01Pages } from '../../hooks/useCact01Pages';
import type { useCact01Destinations } from '../../hooks/useCact01Destinations';
import { duplicatedTags, validationOf } from '../shared';
import type { ReadRecord } from '../types';

type Cact01State = ReturnType<typeof useCact01Pages>;
type Cact01Destinations = ReturnType<typeof useCact01Destinations>;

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

/** What blocks or warns a CACT-01 load before it is sent. */
export const validateCact01 = (cact01: Cact01State, destinations: Cact01Destinations) => {
	const errors: string[] = [];
	const warnings: string[] = [];

	if (!cact01.sourceBatchId) errors.push('Elegí el lote de origen');

	if (!cact01.metadata.fecha_movimiento) errors.push('Fecha del movimiento requerida');

	if (cact01.pendingPage) errors.push('Hay una hoja con un encabezado distinto pendiente de decidir');

	// Everything the backend would reject as a header error, surfaced before the
	// operator spends a round trip on it.
	destinations.blockingIssues.forEach((issue) => errors.push(issue));

	const tags = cact01.rows.map((r) => r.caravana.trim().toUpperCase()).filter(Boolean);

	if (tags.length === 0) errors.push('Sin animales registrados en la planilla');

	const duplicates = duplicatedTags(tags);

	if (duplicates.length > 0) warnings.push(`Caravanas duplicadas: ${duplicates.join(', ')}`);

	const invalidWeights = cact01.rows.filter(
		(r) => r.peso_actual.trim() !== '' && !Number.isFinite(Number(r.peso_actual.replace(',', '.')))
	);

	if (invalidWeights.length > 0) errors.push(`${invalidWeights.length} peso(s) que no son un número`);

	if (cact01.missingPages.length > 0) warnings.push(`Faltan hojas: ${cact01.missingPages.join(', ')}`);

	return validationOf(errors, warnings, tags.length);
};

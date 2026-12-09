import { useLayoutEffect } from 'react';
import { fromLocalChecks, type CodedError, type ScanIssue } from '../components/scan/issues';
import type { ScanValidationResult } from '../components/scan/shared/ScanViewActions';
import type { SimulationPreset } from '../components/scan/simulation/types';
import { generateSimulationSvg } from '../components/scan/simulation/simulationSvgGenerator';
import type { ScanSession } from '../hooks/useScanSession';
import type { IdentifyResponse, ReadRecord } from './types';

export const ING02_CODE = 'ING-02';
export const TOR01_CODE = 'TOR-01';
export const LSER01_CODE = 'LSER-01';

/** A check result: valid when nothing blocks. */
export const validationOf = (errors: string[], warnings: string[], validRowsCount: number): ScanValidationResult => ({
	isValid: errors.length === 0,
	errors,
	warnings,
	validRowsCount
});

/** Tags that appear more than once, as the "Caravanas duplicadas" warning lists them. */
export const duplicatedTags = (tags: string[]): string[] =>
	Array.from(new Set(tags.filter((tag, idx) => tags.indexOf(tag) !== idx)));

/** The review's own checks plus the last server message, as issues for the header chip. */
export const localIssues = (validation: ScanValidationResult, errorMessage: string | null): ScanIssue[] =>
	fromLocalChecks(errorMessage ? [...validation.errors, errorMessage] : validation.errors, validation.warnings);

interface RepairAnswer {
	headerErrors: CodedError[];
	rowErrorsById: Record<string, CodedError[]>;
	editedRowIds: Set<string>;
}

/** The backend's repair answer, minus rows edited since: their old errors no longer guide. */
export const pendingRepairErrors = (repair: RepairAnswer | null) =>
	repair
		? {
				header: repair.headerErrors,
				byRow: Object.fromEntries(
					Object.entries(repair.rowErrorsById).filter(([id]) => !repair.editedRowIds.has(id))
				)
			}
		: { header: [] as CodedError[], byRow: {} as Record<string, CodedError[]> };

/** The same shape the AI returns for a real page: every cell as {value}. */
export const asReadRows = (rows: ReadRecord[]) =>
	rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, { value: v }])));

interface SimulationPage {
	fileName: string;
	metadata: ReadRecord;
	rows: ReadRecord[];
}

/** The pages of a preset: its own, or one page made of its context and rows. */
export const simulationPages = (preset: SimulationPreset): SimulationPage[] =>
	preset.pages && preset.pages.length > 0
		? preset.pages
		: [{ fileName: preset.scenarioLabel, metadata: preset.context, rows: preset.rows }];

/** The preview of page `index`: the first one is already drawn, the rest are drawn with their own data. */
export const simulationPageSvg = (
	preset: SimulationPreset,
	page: SimulationPage,
	index: number,
	count: number,
	firstSvg: string
) =>
	index === 0
		? firstSvg
		: generateSimulationSvg({ ...preset, context: page.metadata, rows: page.rows }, index + 1, count);

/** The message of a failed request: the backend's, the client's, or `fallback`. */
export const errorMessageOf = (err: unknown, fallback: string): string => {
	const failure = err as { response?: { data?: { message?: string } }; message?: string } | null;
	return failure?.response?.data?.message || failure?.message || fallback;
};

interface LoadHandlers {
	onReading: (response: IdentifyResponse, file: File) => void;
	onSimulation: (preset: SimulationPreset, svgUrl: string) => void;
}

/**
 * Applies the load that routed the screen to this template, once, before the first paint: the
 * workspace never shows empty in between.
 */
export function usePendingLoad(session: ScanSession, code: string, handlers: LoadHandlers) {
	useLayoutEffect(() => {
		const load = session.takePendingLoad(code);

		if (!load) return;

		if (load.kind === 'reading') handlers.onReading(load.response, load.file);
		else handlers.onSimulation(load.preset, load.svgUrl);
		// Runs on mount only: each load mounts a fresh adapter.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);
}

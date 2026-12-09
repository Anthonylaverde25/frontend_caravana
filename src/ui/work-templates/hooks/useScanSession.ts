import { useRef, useState } from 'react';
import axiosInstance from '@/utils/axios';
import { generateSimulationSvg, type SimulationPreset } from '../components/scan/simulation';
import { errorMessageOf } from '../scan-adapters/shared';
import type { IdentifyResponse, PendingLoad } from '../scan-adapters/types';

/** How a save ended: saved (success dialog shown), blocked by the backend's repair answer, or failed. */
export type SaveStatus = 'saved' | 'blocked' | 'failed';

/**
 * What the scan screen shares across templates: the document on screen, the reading in flight,
 * the last error, the save in progress and its result. The template's own state lives in its adapter.
 *
 * Each new load (reading, simulation or reset) gets a new `loadId`: the screen keys the adapter
 * with it, so a template always starts from a clean state.
 */
export function useScanSession() {
	const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
	const [isUploading, setIsUploading] = useState(false);
	const [isProcessed, setIsProcessed] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [isSaving, setIsSaving] = useState(false);
	const [saveSuccessResult, setSaveSuccessResult] = useState<unknown>(null);
	const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
	const [loadId, setLoadId] = useState(0);
	const pendingLoad = useRef<PendingLoad | null>(null);

	const startLoad = (load: PendingLoad) => {
		pendingLoad.current = load;
		setLoadId((id) => id + 1);
		setIsProcessed(true);
	};

	/** Sends the sheet to the AI; `onDetected` routes the screen to the template it found. */
	const startReading = async (file: File, fallbackCode: string, onDetected: (code: string) => void) => {
		setErrorMessage(null);
		setFilePreviewUrl(URL.createObjectURL(file));
		setIsUploading(true);

		const formData = new FormData();
		formData.append('document', file);

		try {
			const response = await axiosInstance.post('/work-templates/identify', formData, {
				headers: { 'Content-Type': 'multipart/form-data' },
				timeout: 210000
			});
			const data = response.data as IdentifyResponse;
			const code = data.identified_template?.code || fallbackCode || 'ING-01';

			onDetected(code);
			startLoad({ kind: 'reading', code, response: data, file });
		} catch (err) {
			const failure = err as { response?: { data?: { error?: string } } };
			const message =
				errorMessageOf(err, '') ||
				failure?.response?.data?.error ||
				'No se pudo conectar con el microservicio AI. Verifique que el agente está en ejecución (puerto 8001).';
			console.error('[WorkTemplateScan] OCR identification failed:', message, err);
			setErrorMessage(message);
			setFilePreviewUrl(null);
		} finally {
			setIsUploading(false);
		}
	};

	/** Loads a simulation preset, without the AI. */
	const startSimulation = (preset: SimulationPreset) => {
		setErrorMessage(null);
		const svgUrl = generateSimulationSvg(preset, 1, preset.pages ? preset.pages.length : 1);
		setFilePreviewUrl(svgUrl);
		startLoad({ kind: 'simulation', code: preset.templateCode, preset, svgUrl });
	};

	/** Hands the pending load to the adapter of `code`, once: a second call gets null. */
	const takePendingLoad = (code: string): PendingLoad | null => {
		const load = pendingLoad.current;

		if (!load || load.code !== code) return null;

		pendingLoad.current = null;
		return load;
	};

	/**
	 * Runs a template's save. A result opens the success dialog; null means the backend blocked the
	 * load for repair. A failure shows its message, or `fallback` when it has none.
	 */
	const runSave = async (label: string, fallback: string, task: () => Promise<unknown>): Promise<SaveStatus> => {
		setIsSaving(true);
		setErrorMessage(null);

		try {
			const result = await task();

			if (!result) return 'blocked';

			setSaveSuccessResult(result);
			setIsSuccessDialogOpen(true);
			return 'saved';
		} catch (err) {
			console.error(`Error saving ${label} transaction:`, err);
			setErrorMessage(errorMessageOf(err, fallback));
			return 'failed';
		} finally {
			setIsSaving(false);
		}
	};

	const reset = () => {
		pendingLoad.current = null;
		setFilePreviewUrl(null);
		setIsProcessed(false);
		setErrorMessage(null);
		setSaveSuccessResult(null);
		setLoadId((id) => id + 1);
	};

	return {
		loadId,
		filePreviewUrl,
		setFilePreviewUrl,
		isUploading,
		isProcessed,
		errorMessage,
		setErrorMessage,
		isSaving,
		setIsSaving,
		saveSuccessResult,
		isSuccessDialogOpen,
		closeSuccessDialog: () => setIsSuccessDialogOpen(false),
		startReading,
		startSimulation,
		takePendingLoad,
		runSave,
		reset
	};
}

export type ScanSession = ReturnType<typeof useScanSession>;

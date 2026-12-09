import type { ReactNode } from 'react';
import type { SimulationPreset } from '../components/scan/simulation/types';
import type { ScanIssue } from '../components/scan/issues';
import type { ScanValidationResult } from '../components/scan/shared/ScanViewActions';
import type { ScanSession } from '../hooks/useScanSession';

/**
 * A record as the AI read it from paper (every cell as `{ value, confidence }`), or as a
 * simulation preset writes it. Free-form by design: each template maps the fields it knows.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the AI payload has no fixed schema
export type ReadRecord = Record<string, any>;

/** What POST /work-templates/identify answers for one scanned page. */
export interface IdentifyResponse {
	identified_template?: { code?: string; title?: string } | null;
	context?: ReadRecord;
	data?: { mapped_rows?: ReadRecord[] }[];
	[key: string]: unknown;
}

/** A load waiting for the adapter of its template to mount: a real reading or a simulation. */
export type PendingLoad =
	| { kind: 'reading'; code: string; response: IdentifyResponse; file: File }
	| { kind: 'simulation'; code: string; preset: SimulationPreset; svgUrl: string };

/**
 * One template's review, seen from the shared screen: its checks, its workspace and how it saves.
 * Everything specific to a template lives behind this contract.
 */
export interface ScanTemplateAdapter {
	validation: ScanValidationResult;
	issues: ScanIssue[];
	/** False for sheets confirmed elsewhere (ING-02, ING-03) or without a save flow of their own. */
	canSave: boolean;
	saveLabel: string;
	onSave: () => void;
	/** Another request of the review is running (e.g. obtaining the PAR-01 order). */
	isBusy: boolean;
	workspace: ReactNode;
	/** Repair screens and any other dialog of the template. */
	dialogs: ReactNode;
}

export interface ScanAdapterProps {
	code: string;
	session: ScanSession;
	children: (adapter: ScanTemplateAdapter) => ReactNode;
}

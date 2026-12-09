import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { ximonSheetPath } from '@/ui/ximon/ximonRoutes';
import { useIncomingSheetDocument } from '@/ui/ximon/hooks/useIncomingSheetDocument';
import { getSimulationPreset, type SimulationPreset } from '../components/scan/simulation';
import { ScanReviewShell } from '../components/scan/shared/ScanReviewShell';
import { useScanPreviewControls } from '../hooks/useScanPreviewControls';
import { useScanSession } from '../hooks/useScanSession';
import { ScanTemplateAdapterFor } from '../scan-adapters';

export interface WorkTemplateScanViewProps {
	/** Reports the template read and whether its review still waits for confirmation (XIMON's sheet tab). */
	onReadingChange?: (reading: { code: string; inReview: boolean }) => void;
}

/**
 * Scan and review of a field sheet. The screen owns the route, the document and the load in
 * flight; each template's review lives in its adapter (`scan-adapters/`), mounted fresh on every
 * load so a template always starts clean.
 */
export const WorkTemplateScanView: React.FC<WorkTemplateScanViewProps> = ({ onReadingChange }) => {
	const navigate = useNavigate();
	const { code: routeCode } = useParams<{ code?: string }>();
	const [searchParams] = useSearchParams();

	// The template analyzed is named by the path (/ximon/planilla/cact-01), so the rules of
	// the review follow the URL. The old query params still arrive from saved links.
	const legacyTemplateCode =
		searchParams.get('template') || searchParams.get('templateCode') || searchParams.get('code');
	const urlTemplateCode = (routeCode || legacyTemplateCode || 'ING-01').toUpperCase();

	const routeToTemplate = useCallback(
		(code: string) => navigate(ximonSheetPath(code), { replace: true }),
		[navigate]
	);

	useEffect(() => {
		if (!routeCode && legacyTemplateCode) routeToTemplate(legacyTemplateCode);
	}, [routeCode, legacyTemplateCode, routeToTemplate]);

	const [templateCode, setTemplateCode] = useState<string>(urlTemplateCode);

	useEffect(() => {
		setTemplateCode(urlTemplateCode);
	}, [urlTemplateCode]);

	const [isSimulationOpen, setIsSimulationOpen] = useState(false);
	const session = useScanSession();
	const preview = useScanPreviewControls();

	const showTemplate = (code: string) => {
		routeToTemplate(code);
		setTemplateCode(code);
	};

	const handleReset = () => {
		session.reset();
		preview.resetView();
	};

	const handleFileSelect = (file: File) => session.startReading(file, templateCode, showTemplate);

	const handleSelectPreset = (preset: SimulationPreset) => {
		showTemplate(preset.templateCode);
		session.startSimulation(preset);
	};

	// "Cargar documento" from anywhere in XIMON lands here with the file: a new reading replaces the last one.
	useIncomingSheetDocument((document) => {
		handleReset();
		handleFileSelect(document);
	});

	useEffect(() => {
		onReadingChange?.({ code: templateCode, inReview: session.isProcessed });
	}, [onReadingChange, templateCode, session.isProcessed]);

	return (
		<ScanTemplateAdapterFor
			key={`${templateCode}:${session.loadId}`}
			code={templateCode}
			session={session}
		>
			{(adapter) => (
				<ScanReviewShell
					templateCode={templateCode}
					adapter={adapter}
					session={session}
					preview={preview}
					isSimulationOpen={isSimulationOpen}
					onSimulationOpenChange={setIsSimulationOpen}
					onTemplateChange={showTemplate}
					onFileSelect={handleFileSelect}
					onSelectPreset={handleSelectPreset}
					onQuickSimulate={() =>
						handleSelectPreset(getSimulationPreset(templateCode || 'ING-01', 'HAPPY_PATH'))
					}
					onReset={handleReset}
				/>
			)}
		</ScanTemplateAdapterFor>
	);
};

export default WorkTemplateScanView;

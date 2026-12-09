import React from 'react';
import { Box, Paper, useTheme } from '@mui/material';
import ViewLayout from 'src/components/ViewLayout';
import type { ScanSession } from '../../../hooks/useScanSession';
import type { ScanPreviewControls } from '../../../hooks/useScanPreviewControls';
import type { ScanTemplateAdapter } from '../../../scan-adapters/types';
import { canSaveScannedSheet } from '../../../utils/scanSaveSupport';
import { SimulationSelectorModal, type SimulationPreset } from '../simulation';
import { ScanDocumentPreviewModal } from './ScanDocumentPreviewModal';
import { ScanPreviewColumn } from './ScanPreviewColumn';
import { ScanReviewAlerts } from './ScanReviewAlerts';
import { ScanSuccessDialog } from './ScanSuccessDialog';
import { ScanUnsupportedSheetNotice } from './ScanUnsupportedSheetNotice';
import { ScanUploadStage } from './ScanUploadStage';
import { ScanViewActions } from './ScanViewActions';

interface ScanReviewShellProps {
	templateCode: string;
	adapter: ScanTemplateAdapter;
	session: ScanSession;
	preview: ScanPreviewControls;
	isSimulationOpen: boolean;
	onSimulationOpenChange: (open: boolean) => void;
	onTemplateChange: (code: string) => void;
	onFileSelect: (file: File) => void;
	onSelectPreset: (preset: SimulationPreset) => void;
	onQuickSimulate: () => void;
	onReset: () => void;
}

/**
 * The scan screen around a template's review: header actions, alerts, the upload stage, the scanned
 * page next to the template's workspace, and the shared dialogs.
 */
export const ScanReviewShell: React.FC<ScanReviewShellProps> = ({
	templateCode,
	adapter,
	session,
	preview,
	isSimulationOpen,
	onSimulationOpenChange,
	onTemplateChange,
	onFileSelect,
	onSelectPreset,
	onQuickSimulate,
	onReset
}) => {
	const isDark = useTheme().palette.mode === 'dark';
	const { isProcessed } = session;

	return (
		<ViewLayout
			title="Escanear y Procesar Planilla de Campo"
			subtitle="Carga una fotografía o escaneo de la planilla para extracción automática con AI y persistencia transaccional."
			actions={
				<ScanViewActions
					templateCode={templateCode}
					onTemplateChange={onTemplateChange}
					onOpenSimulation={() => onSimulationOpenChange(true)}
					isProcessed={isProcessed}
					issues={adapter.issues}
					validation={adapter.validation}
					onReset={onReset}
					showSave={adapter.canSave}
					isSaving={session.isSaving}
					isBusy={adapter.isBusy}
					saveLabel={adapter.saveLabel}
					onSave={adapter.onSave}
				/>
			}
		>
			<Box sx={{ p: { xs: 2, md: 3 }, width: '100%', maxWidth: '1800px', mx: 'auto' }}>
				{isProcessed && !canSaveScannedSheet(templateCode) && (
					<ScanUnsupportedSheetNotice templateCode={templateCode} />
				)}

				<ScanReviewAlerts
					templateCode={templateCode}
					isProcessed={isProcessed}
					validation={adapter.validation}
					errorMessage={session.errorMessage}
					onDismissError={() => session.setErrorMessage(null)}
				/>

				{!isProcessed && (
					<ScanUploadStage
						templateCode={templateCode}
						isUploading={session.isUploading}
						onFileSelect={onFileSelect}
						onOpenSimulation={() => onSimulationOpenChange(true)}
						onQuickSimulate={onQuickSimulate}
					/>
				)}

				{isProcessed && (
					<Box
						sx={{
							display: 'flex',
							flexDirection: { xs: 'column', lg: 'row' },
							gap: 3,
							alignItems: 'flex-start'
						}}
					>
						<ScanPreviewColumn
							previewUrl={session.filePreviewUrl}
							controls={preview}
						/>

						<Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
							<Paper
								elevation={0}
								sx={{
									border: '1px solid',
									borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0',
									borderRadius: '8px',
									overflow: 'hidden',
									bgcolor: 'background.paper',
									boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
								}}
							>
								{adapter.workspace}
							</Paper>
						</Box>
					</Box>
				)}

				<ScanDocumentPreviewModal
					open={preview.isModalOpen}
					onClose={preview.closeModal}
					previewUrl={session.filePreviewUrl}
					zoomLevel={preview.modalZoomLevel}
					rotation={preview.modalRotation}
					onZoomIn={preview.modalZoomIn}
					onZoomOut={preview.modalZoomOut}
					onRotate={preview.modalRotate}
					onReset={preview.modalReset}
				/>

				<SimulationSelectorModal
					open={isSimulationOpen}
					onClose={() => onSimulationOpenChange(false)}
					currentTemplateCode={templateCode}
					onSelectPreset={onSelectPreset}
				/>

				{adapter.dialogs}

				<ScanSuccessDialog
					open={session.isSuccessDialogOpen}
					onClose={session.closeSuccessDialog}
					onReset={onReset}
					templateCode={templateCode}
					result={session.saveSuccessResult}
				/>
			</Box>
		</ViewLayout>
	);
};

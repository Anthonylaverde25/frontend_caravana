import React from 'react';
import { Button } from '@mui/material';
import { Visibility as VisibilityIcon } from '@mui/icons-material';
import type { ScanPreviewControls } from '../../../hooks/useScanPreviewControls';
import { ScanPreviewSidePanel } from './ScanPreviewSidePanel';

interface ScanPreviewColumnProps {
	previewUrl: string | null;
	controls: ScanPreviewControls;
}

/** Left column of the review: the scanned page, or the button that shows it again once hidden. */
export const ScanPreviewColumn: React.FC<ScanPreviewColumnProps> = ({ previewUrl, controls }) => {
	if (!previewUrl) return null;

	if (!controls.showPreview) {
		return (
			<Button
				variant="outlined"
				size="small"
				startIcon={<VisibilityIcon />}
				onClick={controls.show}
				sx={{ textTransform: 'none', fontWeight: 600, mb: 2, borderRadius: '6px' }}
			>
				Ver Documento Escaneado
			</Button>
		);
	}

	return (
		<ScanPreviewSidePanel
			previewUrl={previewUrl}
			zoomLevel={controls.zoomLevel}
			rotation={controls.rotation}
			onZoomIn={controls.zoomIn}
			onZoomOut={controls.zoomOut}
			onRotate={controls.rotate}
			onOpenModal={controls.openModal}
			onHide={controls.hide}
		/>
	);
};

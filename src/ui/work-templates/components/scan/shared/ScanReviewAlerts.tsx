import React from 'react';
import { Alert, Box, Typography } from '@mui/material';
import type { ScanValidationResult } from './ScanViewActions';

interface ScanReviewAlertsProps {
	templateCode: string;
	isProcessed: boolean;
	validation: ScanValidationResult;
	/** The last failure of the reading or the save, as the server or the client reported it. */
	errorMessage: string | null;
	onDismissError: () => void;
}

/** Banners above the review: the template's errors and warnings, and the last failure. */
export const ScanReviewAlerts: React.FC<ScanReviewAlertsProps> = ({
	templateCode,
	isProcessed,
	validation,
	errorMessage,
	onDismissError
}) => (
	<>
		{isProcessed && (!validation.isValid || validation.warnings.length > 0) && (
			<Box sx={{ mb: 3 }}>
				{validation.errors.map((err, i) => (
					<Alert
						key={`err-${i}`}
						severity="error"
						sx={{ mb: 1, borderRadius: '6px' }}
					>
						<strong>Validación de Plantilla ({templateCode}):</strong> {err}
					</Alert>
				))}
				{validation.warnings.map((warn, i) => (
					<Alert
						key={`warn-${i}`}
						severity="warning"
						sx={{ mb: 1, borderRadius: '6px' }}
					>
						<strong>Advertencia ({templateCode}):</strong> {warn}
					</Alert>
				))}
			</Box>
		)}

		{errorMessage && (
			<Alert
				severity="error"
				sx={{ mb: 3, borderRadius: '6px', '& .MuiAlert-message': { width: '100%' } }}
				onClose={onDismissError}
			>
				<Box>
					<Typography
						variant="body2"
						sx={{ fontWeight: 800, mb: 0.5 }}
					>
						El análisis de la imagen falló
					</Typography>
					<Typography
						variant="body2"
						sx={{ color: 'inherit', opacity: 0.85 }}
					>
						{errorMessage}
					</Typography>
					<Typography
						variant="caption"
						sx={{ display: 'block', mt: 1, opacity: 0.7 }}
					>
						Asegúrese de que el microservicio <strong>ai-agent</strong> esté corriendo en el puerto 8001
						antes de cargar la planilla. Puede reiniciarlo con:{' '}
						<code>uvicorn app.main:app --port 8001</code>
					</Typography>
				</Box>
			</Alert>
		)}
	</>
);

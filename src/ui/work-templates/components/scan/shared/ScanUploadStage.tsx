import React, { useRef } from 'react';
import { Box, Button, CircularProgress, Paper, Stack, Typography, useTheme } from '@mui/material';
import { AutoAwesome as AutoAwesomeIcon, CloudUpload as CloudUploadIcon } from '@mui/icons-material';

const ACCEPTED_FILE_TYPES = '.png,.jpg,.jpeg,.webp,.pdf';

const actionButtonSx = { py: 1.2, textTransform: 'none', borderRadius: '6px' } as const;

interface ScanUploadStageProps {
	templateCode: string;
	isUploading: boolean;
	onFileSelect: (file: File) => void;
	onOpenSimulation: () => void;
	/** Loads the happy-path simulation of the current template, without the AI. */
	onQuickSimulate: () => void;
}

/** First stage of the scan view: drop or pick the sheet, or start a simulation. */
export const ScanUploadStage: React.FC<ScanUploadStageProps> = ({
	templateCode,
	isUploading,
	onFileSelect,
	onOpenSimulation,
	onQuickSimulate
}) => {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const isDark = useTheme().palette.mode === 'dark';

	return (
		<Paper
			elevation={0}
			sx={{
				p: { xs: 4, md: 8 },
				borderRadius: '8px',
				border: '2px dashed',
				borderColor: isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1',
				bgcolor: 'background.paper',
				textAlign: 'center',
				cursor: 'pointer',
				transition: 'all 0.2s ease',
				boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
				'&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' }
			}}
			onClick={() => fileInputRef.current?.click()}
		>
			<input
				ref={fileInputRef}
				type="file"
				accept={ACCEPTED_FILE_TYPES}
				style={{ display: 'none' }}
				onChange={(e) => {
					if (e.target.files && e.target.files[0]) {
						onFileSelect(e.target.files[0]);
					}
				}}
			/>

			{isUploading ? (
				<Box sx={{ py: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
					<CircularProgress
						size={56}
						sx={{ color: '#6366f1' }}
					/>
					<Typography
						variant="h6"
						sx={{ fontWeight: 800 }}
					>
						Analizando Planilla con AI Agent...
					</Typography>
					<Typography
						variant="body2"
						color="text.secondary"
					>
						Extrayendo código de plantilla, metadatos de lote y tipificación de caravanas...
					</Typography>
				</Box>
			) : (
				<Box sx={{ py: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
					<Box
						sx={{
							width: 72,
							height: 72,
							border: '1px solid',
							borderColor: 'primary.main',
							borderRadius: '12px',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							mb: 1,
							bgcolor: 'action.hover'
						}}
					>
						<CloudUploadIcon sx={{ fontSize: 40, color: 'primary.main' }} />
					</Box>
					<Typography
						variant="h5"
						sx={{ fontWeight: 800 }}
					>
						Sube la Planilla de Campo Escaneada o Fotografía
					</Typography>
					<Typography
						variant="body2"
						color="text.secondary"
						sx={{ maxWidth: 500 }}
					>
						Formatos soportados: PNG, JPG, JPEG, WEBP o PDF. El sistema detectará automáticamente la
						plantilla ING-01 y extraerá las caravanas registradas.
					</Typography>

					<Stack
						direction={{ xs: 'column', sm: 'row' }}
						spacing={2}
						sx={{ mt: 2 }}
					>
						<Button
							variant="contained"
							sx={{ ...actionButtonSx, px: 4, fontWeight: 800 }}
							onClick={(e) => {
								e.stopPropagation();
								fileInputRef.current?.click();
							}}
						>
							Seleccionar Documento Real
						</Button>

						<Button
							variant="contained"
							color="secondary"
							startIcon={<AutoAwesomeIcon />}
							sx={{ ...actionButtonSx, px: 3, fontWeight: 800 }}
							onClick={(e) => {
								e.stopPropagation();
								onOpenSimulation();
							}}
						>
							⚡ Centro de Simulaciones (Probar Flujos sin AI)
						</Button>

						<Button
							variant="outlined"
							color="secondary"
							sx={{ ...actionButtonSx, px: 2.5, fontWeight: 700 }}
							onClick={(e) => {
								e.stopPropagation();
								onQuickSimulate();
							}}
						>
							Simulación Rápida ({templateCode})
						</Button>
					</Stack>
				</Box>
			)}
		</Paper>
	);
};

import React from 'react';
import { Box, Button, CircularProgress, MenuItem, Select, Stack, Tooltip, Typography } from '@mui/material';
import { AutoAwesome as AutoAwesomeIcon, Refresh as RefreshIcon, Save as SaveIcon } from '@mui/icons-material';
import { ScanIssuesChip, type ScanIssue } from '../issues';

/** What the review's checks say about the current load, whatever the template. */
export interface ScanValidationResult {
	isValid: boolean;
	errors: string[];
	warnings: string[];
	validRowsCount: number;
}

const TEMPLATE_OPTIONS: { code: string; label: string }[] = [
	{ code: 'ING-01', label: 'ING-01 • Compra Directa' },
	{ code: 'ING-02', label: 'ING-02 • Orden de Ingreso Externo' },
	{ code: 'ING-03', label: 'ING-03 • Recepción de DTE (anexo de ING-02)' },
	{ code: 'TOR-01', label: 'TOR-01 • Revisación Andrológica & Manga' },
	{ code: 'LSER-01', label: 'LSER-01 • Inicio de Servicio (orden planificada)' },
	{ code: 'DEST-01', label: 'DEST-01 • Destete y Lote de Destete' },
	{ code: 'CACT-01', label: 'CACT-01 • Cambio de Actividad' },
	{ code: 'REP-01', label: 'REP-01 • Tacto & Ecografía' },
	{ code: 'PAR-01', label: 'PAR-01 • Planilla de Parición' },
	{ code: 'MON-01', label: 'MON-01 • Servicio de Monta a Campo' },
	{ code: 'OP-01', label: 'OP-01 • Control Mensual' },
	{ code: 'OP-02', label: 'OP-02 • Invernada' }
];

interface ScanViewActionsProps {
	templateCode: string;
	onTemplateChange: (code: string) => void;
	onOpenSimulation: () => void;
	isProcessed: boolean;
	issues: ScanIssue[];
	validation: ScanValidationResult;
	onReset: () => void;
	/** False for sheets confirmed elsewhere (ING-02, ING-03) or without a save flow of their own. */
	showSave: boolean;
	isSaving: boolean;
	/** Another request of the review is running (e.g. obtaining the PAR-01 order). */
	isBusy: boolean;
	saveLabel: string;
	onSave: () => void;
}

/** Header actions of the scan view: template selector, simulation center, issues, reset and confirm. */
export const ScanViewActions: React.FC<ScanViewActionsProps> = ({
	templateCode,
	onTemplateChange,
	onOpenSimulation,
	isProcessed,
	issues,
	validation,
	onReset,
	showSave,
	isSaving,
	isBusy,
	saveLabel,
	onSave
}) => (
	<Stack
		direction="row"
		spacing={1.5}
		alignItems="center"
		flexWrap="wrap"
	>
		<Select
			value={templateCode}
			onChange={(e) => onTemplateChange(e.target.value)}
			size="small"
			sx={{ fontWeight: 600, borderRadius: '6px', minWidth: 190, height: 36, bgcolor: 'background.paper' }}
		>
			{TEMPLATE_OPTIONS.map((option) => (
				<MenuItem
					key={option.code}
					value={option.code}
				>
					{option.label}
				</MenuItem>
			))}
		</Select>

		<Button
			variant="contained"
			color="secondary"
			startIcon={<AutoAwesomeIcon />}
			onClick={onOpenSimulation}
			sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', boxShadow: 'none' }}
		>
			⚡ Centro de Simulaciones
		</Button>

		{isProcessed && (
			<Stack
				direction="row"
				spacing={1}
				alignItems="center"
			>
				<ScanIssuesChip
					templateCode={templateCode}
					issues={issues}
					validLabel={`Validado (${validation.validRowsCount})`}
				/>
				<Button
					variant="outlined"
					color="secondary"
					size="small"
					startIcon={<RefreshIcon />}
					onClick={onReset}
					sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
				>
					Limpiar
				</Button>
				{/* A disabled button used to look exactly like an enabled one on this header, so a
            click that could not happen read as a click that did nothing. It now looks
            disabled and says, on hover, what is still missing. */}
				{showSave && (
					<Tooltip
						arrow
						title={
							!isSaving && !validation.isValid ? (
								<Box>
									<Typography
										variant="caption"
										sx={{ fontWeight: 600, display: 'block' }}
									>
										Falta resolver antes de continuar:
									</Typography>
									{validation.errors.map((error) => (
										<Typography
											key={error}
											variant="caption"
											sx={{ display: 'block' }}
										>
											• {error}
										</Typography>
									))}
								</Box>
							) : (
								''
							)
						}
					>
						<span>
							<Button
								variant="contained"
								color="primary"
								size="small"
								startIcon={
									isSaving ? (
										<CircularProgress
											size={16}
											color="inherit"
										/>
									) : (
										<SaveIcon />
									)
								}
								disabled={isSaving || isBusy || !validation.isValid}
								onClick={onSave}
								sx={{
									textTransform: 'none',
									fontWeight: 600,
									px: 2.5,
									borderRadius: '6px',
									// The theme paints disabled buttons with the enabled colour; opacity is the
									// one property it leaves alone.
									'&.Mui-disabled': { opacity: 0.45 }
								}}
							>
								{saveLabel}
							</Button>
						</span>
					</Tooltip>
				)}
			</Stack>
		)}
	</Stack>
);

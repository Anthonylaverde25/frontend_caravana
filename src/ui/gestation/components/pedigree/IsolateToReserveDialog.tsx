import { useState } from 'react';
import {
	Box,
	Button,
	Chip,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	IconButton,
	Paper,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	TextField,
	Typography,
	useTheme,
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { formatInbreedingBadge, type InbreedingListItem } from '@/core/genetics';
import { formatNodeTag, getRiskPalette } from './pedigreeRiskTheme';

interface IsolateToReserveDialogProps {
	open: boolean;
	onClose: () => void;
	selectedRecords: InbreedingListItem[];
	onConfirm: (reason: string) => Promise<void>;
	isSubmitting?: boolean;
}

export default function IsolateToReserveDialog({
	open,
	onClose,
	selectedRecords,
	onConfirm,
	isSubmitting = false,
}: IsolateToReserveDialogProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';

	const [reason, setReason] = useState<string>(
		'Apartado preventivo por consanguinidad / evaluación zootécnica desde Pedigree'
	);

	const criticalCount = selectedRecords.filter((r) => r.risk === 'CRITICAL').length;
	const alertCount = selectedRecords.filter((r) => r.risk === 'HIGH' || r.risk === 'MODERATE').length;
	const otherCount = selectedRecords.length - criticalCount - alertCount;

	return (
		<Dialog
			open={open}
			onClose={isSubmitting ? undefined : onClose}
			maxWidth="md"
			fullWidth
			PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
		>
			<DialogTitle sx={{ p: 2, px: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
				<Typography variant="h6" sx={{ fontSize: '1.1rem', fontWeight: 600 }}>
					Apartar Animales al Lote Reserva ({selectedRecords.length})
				</Typography>
				<IconButton onClick={onClose} disabled={isSubmitting} sx={{ color: 'primary.main' }}>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</DialogTitle>

			<DialogContent sx={{ p: 3 }}>
				<Stack spacing={2.5}>
					<Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(3, 1fr)' }, gap: 1.5 }}>
						<Paper variant="outlined" sx={{ p: 1.5, borderRadius: '6px' }}>
							<Typography variant="caption" sx={{ color: 'error.main', fontWeight: 800, textTransform: 'uppercase' }}>Críticos (&gt; 12.5%)</Typography>
							<Typography variant="h6" sx={{ fontWeight: 900, color: 'error.main' }}>{criticalCount} animales</Typography>
						</Paper>
						<Paper variant="outlined" sx={{ p: 1.5, borderRadius: '6px' }}>
							<Typography variant="caption" sx={{ color: 'warning.main', fontWeight: 800, textTransform: 'uppercase' }}>Alerta (Moderado / Alto)</Typography>
							<Typography variant="h6" sx={{ fontWeight: 900, color: 'warning.main' }}>{alertCount} animales</Typography>
						</Paper>
						<Paper variant="outlined" sx={{ p: 1.5, borderRadius: '6px' }}>
							<Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase' }}>Otros / Sin alerta</Typography>
							<Typography variant="h6" sx={{ fontWeight: 900 }}>{otherCount} animales</Typography>
						</Paper>
					</Box>

					<Paper variant="outlined" sx={{ borderRadius: '6px', overflow: 'hidden' }}>
						<TableContainer sx={{ maxHeight: 220 }}>
							<Table size="small" stickyHeader>
								<TableHead>
									<TableRow>
										<TableCell sx={{ fontWeight: 800, fontSize: '0.72rem' }}>Caravana</TableCell>
										<TableCell sx={{ fontWeight: 800, fontSize: '0.72rem' }}>Categoría / Sexo</TableCell>
										<TableCell sx={{ fontWeight: 800, fontSize: '0.72rem' }}>Lote Actual</TableCell>
										<TableCell sx={{ fontWeight: 800, fontSize: '0.72rem' }}>Consanguinidad (Fx)</TableCell>
									</TableRow>
								</TableHead>
								<TableBody>
									{selectedRecords.map((r) => {
										const palette = getRiskPalette(r.risk, isDark);
										return (
											<TableRow key={r.id} hover>
												<TableCell sx={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '0.8rem', color: 'primary.main' }}>
													{formatNodeTag(r.identification, r.label)}
												</TableCell>
												<TableCell sx={{ fontSize: '0.75rem' }}>
													{r.category || 'Bovino'} ({r.sex === 'M' ? 'Macho ♂' : 'Hembra ♀'})
												</TableCell>
												<TableCell sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'text.secondary' }}>
													{r.batch || '—'}
												</TableCell>
												<TableCell>
													<Chip
														size="small"
														label={formatInbreedingBadge(r.f, r.risk, r.f_min, r.f_max)}
														sx={{ fontWeight: 700, fontSize: '0.68rem', height: 20, bgcolor: palette.bg, color: palette.text, border: '1px solid', borderColor: palette.border }}
													/>
												</TableCell>
											</TableRow>
										);
									})}
								</TableBody>
							</Table>
						</TableContainer>
					</Paper>

					<TextField
						label="Motivo del Apartado / Observaciones de Trazabilidad"
						variant="filled"
						multiline
						rows={2}
						size="small"
						fullWidth
						value={reason}
						onChange={(e) => setReason(e.target.value)}
						disabled={isSubmitting}
						InputProps={{ sx: { bgcolor: 'action.hover' } }}
					/>
				</Stack>
			</DialogContent>

			<DialogActions sx={{ p: 2, px: 3, bgcolor: 'background.default', borderTop: 1, borderColor: 'divider', justifyContent: 'space-between' }}>
				<Button variant="text" onClick={onClose} disabled={isSubmitting} sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}>
					Cancelar
				</Button>
				<Button
					variant="contained"
					onClick={() => void onConfirm(reason.trim())}
					disabled={isSubmitting || selectedRecords.length === 0}
					startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : <FuseSvgIcon size={18}>heroicons-outline:arrow-right-on-rectangle</FuseSvgIcon>}
					sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', px: 3.5, fontWeight: 700, borderRadius: '6px', textTransform: 'none', boxShadow: 'none' }}
				>
					{isSubmitting ? 'Apartando...' : `Confirmar Apartado (${selectedRecords.length})`}
				</Button>
			</DialogActions>
		</Dialog>
	);
}

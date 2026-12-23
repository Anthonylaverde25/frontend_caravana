import { useMemo, useState } from 'react';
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
	InputAdornment,
	Paper,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TablePagination,
	TableRow,
	TextField,
	Typography,
	useTheme,
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { isBreedingCandidate } from '@/core/caravans/domain/rules/isBreedingCandidate';
import { formatInbreedingBadge, type InbreedingRisk } from '@/core/genetics';
import { useCaravansSummary } from '@/features/caravans/hooks/useCaravansSummary';
import { useMatingSimulation } from '@/features/genetics/hooks';
import { formatNodeTag, getRiskPalette } from './pedigreeRiskTheme';

export interface RiskyCrossSubject {
	id: number;
	identification: string | null;
	label: string;
	sex: 'M' | 'H' | null;
	breed: string | null;
	category: string | null;
}

interface CaravanRiskyCrossesDialogProps {
	open: boolean;
	onClose: () => void;
	caravan: RiskyCrossSubject | null;
	onOpenMatingAdvisor: (damId?: number, sireId?: number) => void;
}

export default function CaravanRiskyCrossesDialog({
	open,
	onClose,
	caravan,
	onOpenMatingAdvisor,
}: CaravanRiskyCrossesDialogProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';

	const [searchTerm, setSearchTerm] = useState('');
	const [filterSeverity, setFilterSeverity] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MODERATE'>('ALL');
	const [page, setPage] = useState(0);
	const [rowsPerPage, setRowsPerPage] = useState(10);

	const isMale = caravan?.sex === 'M';
	const { data: candidatesPage, isLoading: loadingCandidates } = useCaravansSummary({
		scope: 'own',
		sex: isMale ? 'H' : 'M',
		perPage: 200,
		enabled: open && Boolean(caravan),
	});

	const candidateIds = useMemo(() => {
		if (!caravan) return [];
		return (candidatesPage?.data ?? [])
			.filter((c) => c.id !== caravan.id && isBreedingCandidate(c) && c.reproductive_status !== 'NOT_APPLICABLE' && !c.is_dead && !c.exit)
			.map((c) => c.id);
	}, [candidatesPage?.data, caravan]);

	const simParams = useMemo(() => {
		if (!caravan || candidateIds.length === 0) return null;
		return isMale
			? { bull_ids: [caravan.id], female_ids: candidateIds }
			: { bull_ids: candidateIds, female_ids: [caravan.id] };
	}, [caravan, candidateIds, isMale]);

	const { data: sim, isLoading: loadingSim } = useMatingSimulation(simParams, open && Boolean(simParams));

	const filteredPairs = useMemo(() => {
		const pairs = sim?.risky_pairs ?? [];
		const q = searchTerm.trim().toLowerCase();
		return pairs.filter((pair) => {
			if (filterSeverity !== 'ALL' && pair.risk !== filterSeverity) return false;
			if (!q) return true;
			const partnerLabel = (isMale ? pair.female_label : pair.bull_label).toLowerCase();
			return partnerLabel.includes(q) || pair.relationship_label.toLowerCase().includes(q);
		});
	}, [sim?.risky_pairs, filterSeverity, searchTerm, isMale]);

	const paginated = useMemo(
		() => filteredPairs.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
		[filteredPairs, page, rowsPerPage]
	);

	if (!caravan) return null;

	const summary = sim?.summary;
	const safeCount = (summary?.none ?? 0) + (summary?.very_low ?? 0);
	const riskyCount = (summary?.critical ?? 0) + (summary?.high ?? 0) + (summary?.moderate ?? 0);

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="lg"
			fullWidth
			PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
		>
			<DialogTitle sx={{ p: 2, px: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
				<Box>
					<Typography variant="h6" sx={{ fontSize: '1.1rem', fontWeight: 600 }}>
						Auditoría de Cruces Riesgosos · {formatNodeTag(caravan.identification, caravan.label)}
					</Typography>
					<Typography variant="caption" color="text.secondary">
						{caravan.category || 'Bovino'} • {caravan.breed || 'Sin raza'} • Evaluado contra {candidateIds.length} reproductores aptos
					</Typography>
				</Box>
				<IconButton onClick={onClose} sx={{ color: 'primary.main' }}>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</DialogTitle>

			<DialogContent sx={{ p: 3 }}>
				{loadingCandidates || loadingSim ? (
					<Box sx={{ p: 6, display: 'flex', justifyContent: 'center', gap: 1.5 }}>
						<CircularProgress size={26} />
						<Typography variant="body2" color="text.secondary">Evaluando combinaciones en el motor genético...</Typography>
					</Box>
				) : (
					<Stack spacing={2.5}>
						<Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(4, 1fr)' }, gap: 1.5 }}>
							<Paper variant="outlined" sx={{ p: 1.5, borderRadius: '6px' }}>
								<Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>Evaluados</Typography>
								<Typography variant="h5" sx={{ fontWeight: 900 }}>{summary?.pairs ?? candidateIds.length}</Typography>
							</Paper>
							<Paper variant="outlined" sx={{ p: 1.5, borderRadius: '6px' }}>
								<Typography variant="caption" sx={{ fontWeight: 700, color: 'success.main', textTransform: 'uppercase' }}>Seguros (&lt; 3.1%)</Typography>
								<Typography variant="h5" sx={{ fontWeight: 900, color: 'success.main' }}>{safeCount}</Typography>
							</Paper>
							<Paper variant="outlined" sx={{ p: 1.5, borderRadius: '6px' }}>
								<Typography variant="caption" sx={{ fontWeight: 700, color: 'error.main', textTransform: 'uppercase' }}>Cruces en Riesgo</Typography>
								<Typography variant="h5" sx={{ fontWeight: 900, color: 'error.main' }}>{riskyCount}</Typography>
							</Paper>
							<Paper variant="outlined" sx={{ p: 1.5, borderRadius: '6px' }}>
								<Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>Sin pedigrí</Typography>
								<Typography variant="h5" sx={{ fontWeight: 900 }}>{summary?.unknown ?? 0}</Typography>
							</Paper>
						</Box>

						<Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={1.5}>
							<TextField
								size="small"
								variant="filled"
								placeholder="Buscar pareja o vínculo..."
								value={searchTerm}
								onChange={(e) => {
									setSearchTerm(e.target.value);
									setPage(0);
								}}
								sx={{ minWidth: { md: 320 } }}
								InputProps={{
									sx: { bgcolor: 'action.hover' },
									startAdornment: (
										<InputAdornment position="start">
											<FuseSvgIcon size={18}>heroicons-outline:magnifying-glass</FuseSvgIcon>
										</InputAdornment>
									),
								}}
							/>
							<Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
								{(['ALL', 'CRITICAL', 'HIGH', 'MODERATE'] as const).map((sev) => (
									<Chip
										key={sev}
										size="small"
										clickable
										label={sev === 'ALL' ? `Todas (${riskyCount})` : sev === 'CRITICAL' ? `Críticas (${summary?.critical ?? 0})` : sev === 'HIGH' ? `Altas (${summary?.high ?? 0})` : `Moderadas (${summary?.moderate ?? 0})`}
										color={filterSeverity === sev ? 'primary' : 'default'}
										variant={filterSeverity === sev ? 'filled' : 'outlined'}
										onClick={() => {
											setFilterSeverity(sev);
											setPage(0);
										}}
										sx={{ fontWeight: 700 }}
									/>
								))}
							</Stack>
						</Stack>

						<Paper variant="outlined" sx={{ borderRadius: '6px', overflow: 'hidden' }}>
							<TableContainer sx={{ maxHeight: 380 }}>
								<Table size="small" stickyHeader>
									<TableHead>
										<TableRow>
											<TableCell sx={{ fontWeight: 800, fontSize: '0.72rem' }}>#</TableCell>
											<TableCell sx={{ fontWeight: 800, fontSize: '0.72rem' }}>{isMale ? 'Vientre' : 'Reproductor'}</TableCell>
											<TableCell sx={{ fontWeight: 800, fontSize: '0.72rem' }}>Consanguinidad (Fx)</TableCell>
											<TableCell sx={{ fontWeight: 800, fontSize: '0.72rem' }}>Vínculo</TableCell>
											<TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', textAlign: 'center' }}>Acción</TableCell>
										</TableRow>
									</TableHead>
									<TableBody>
										{paginated.map((pair, idx) => {
											const palette = getRiskPalette(pair.risk as InbreedingRisk, isDark);
											return (
												<TableRow key={`${pair.bull_id}-${pair.female_id}`} hover>
													<TableCell>{page * rowsPerPage + idx + 1}</TableCell>
													<TableCell sx={{ fontFamily: 'monospace', fontWeight: 800 }}>
														{isMale ? pair.female_label : pair.bull_label}
													</TableCell>
													<TableCell>
														<Chip
															size="small"
															label={formatInbreedingBadge(pair.f, pair.risk)}
															sx={{ fontWeight: 700, bgcolor: palette.bg, color: palette.text, border: '1px solid', borderColor: palette.border }}
														/>
													</TableCell>
													<TableCell>{pair.relationship_label}</TableCell>
													<TableCell sx={{ textAlign: 'center' }}>
														<Button
															size="small"
															variant="outlined"
															color="warning"
															onClick={() => {
																onClose();
																onOpenMatingAdvisor(pair.female_id, pair.bull_id);
															}}
															sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.7rem' }}
														>
															Simular
														</Button>
													</TableCell>
												</TableRow>
											);
										})}
										{paginated.length === 0 && (
											<TableRow>
												<TableCell colSpan={5} sx={{ py: 5, textAlign: 'center', color: 'text.secondary' }}>
													No se detectaron cruces riesgosos bajo los criterios seleccionados.
												</TableCell>
											</TableRow>
										)}
									</TableBody>
								</Table>
							</TableContainer>
							<TablePagination
								rowsPerPageOptions={[10, 25, 50]}
								component="div"
								count={filteredPairs.length}
								rowsPerPage={rowsPerPage}
								page={page}
								onPageChange={(_, p) => setPage(p)}
								onRowsPerPageChange={(e) => {
									setRowsPerPage(parseInt(e.target.value, 10));
									setPage(0);
								}}
								labelRowsPerPage="Filas:"
							/>
						</Paper>
					</Stack>
				)}
			</DialogContent>

			<DialogActions sx={{ p: 2, px: 3, bgcolor: 'background.default', borderTop: 1, borderColor: 'divider', justifyContent: 'flex-end' }}>
				<Button variant="contained" onClick={onClose} sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', px: 3.5, fontWeight: 700, borderRadius: '6px', textTransform: 'none', boxShadow: 'none' }}>
					Cerrar
				</Button>
			</DialogActions>
		</Dialog>
	);
}

import { useEffect, useMemo, useState } from 'react';
import {
	Alert,
	Box,
	Button,
	Checkbox,
	Chip,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	FormControl,
	FormControlLabel,
	IconButton,
	InputLabel,
	MenuItem,
	Paper,
	Radio,
	RadioGroup,
	Select,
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
import { toast } from 'sonner';
import { isBreedingCandidate } from '@/core/caravans/domain/rules/isBreedingCandidate';
import { formatInbreedingBadge, type InbreedingListItem, type SimulationBull } from '@/core/genetics';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { useCaravansSummary } from '@/features/caravans/hooks/useCaravansSummary';
import { useMatingSimulation } from '@/features/genetics/hooks';
import { useCreateServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { formatNodeTag, getRiskPalette } from './pedigreeRiskTheme';

interface OutcrossingRescueDialogProps {
	open: boolean;
	onClose: () => void;
	selectedFemaleRecords: InbreedingListItem[];
	onSuccess?: () => void;
}

interface VerifiedRescueBull {
	bull: SimulationBull;
	hasAllVerifiedOutcross: boolean;
	verifiedCount: number;
	unknownCount: number;
}

export default function OutcrossingRescueDialog({
	open,
	onClose,
	selectedFemaleRecords,
	onSuccess,
}: OutcrossingRescueDialogProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';

	const { data: allBatches = [] } = useBatches();
	const batches = useMemo(() => allBatches.filter((b) => b.isCria() && !b.provider_id), [allBatches]);
	const createOrderMutation = useCreateServiceOrder();

	const { data: bullsPage, isLoading: loadingBulls } = useCaravansSummary({
		scope: 'own',
		sex: 'M',
		perPage: 200,
		enabled: open,
	});

	const candidateBullIds = useMemo(
		() =>
			(bullsPage?.data ?? [])
				.filter((b) => isBreedingCandidate(b) && b.reproductive_status !== 'NOT_APPLICABLE' && !b.is_dead && !b.exit)
				.map((b) => b.id),
		[bullsPage?.data]
	);

	const femaleIds = useMemo(() => selectedFemaleRecords.map((r) => r.id), [selectedFemaleRecords]);

	const { data: sim, isLoading: loadingSim } = useMatingSimulation(
		{ bull_ids: candidateBullIds, female_ids: femaleIds },
		open && candidateBullIds.length > 0 && femaleIds.length > 0
	);

	const { pureRescueBulls, unverifiedZeroCount } = useMemo(() => {
		if (!sim || femaleIds.length === 0) {
			return { pureRescueBulls: [] as VerifiedRescueBull[], unverifiedZeroCount: 0 };
		}
		const verified: VerifiedRescueBull[] = [];
		let unverified = 0;

		sim.bulls.forEach((bull) => {
			let verifiedCount = 0;
			let unknownCount = 0;
			let hasAnyRisk = false;

			sim.matrix.forEach((row) => {
				const cell = row.by_bull[bull.id];
				if (!cell) return;
				if (cell.risk === 'NONE' && cell.has_sufficient_pedigree) {
					verifiedCount++;
				} else if (cell.risk === 'UNKNOWN' || !cell.has_sufficient_pedigree) {
					unknownCount++;
				} else {
					hasAnyRisk = true;
				}
			});

			if (!hasAnyRisk && verifiedCount === sim.matrix.length && sim.matrix.length > 0) {
				verified.push({ bull, hasAllVerifiedOutcross: true, verifiedCount, unknownCount });
			} else if (!hasAnyRisk && unknownCount > 0) {
				unverified++;
			}
		});

		verified.sort((a, b) => a.bull.label.localeCompare(b.bull.label));
		return { pureRescueBulls: verified, unverifiedZeroCount: unverified };
	}, [sim, femaleIds.length]);

	const [serviceType, setServiceType] = useState<'single' | 'rotation'>('single');
	const [selectedBullIds, setSelectedBullIds] = useState<number[]>([]);
	const [selectedBatchId, setSelectedBatchId] = useState<number | ''>('');
	const [orderCode, setOrderCode] = useState<string>('');
	const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
	const [observations, setObservations] = useState<string>(
		'[RESCATE EXOGÁMICO - Fx 0.0% VERIFICADO] Servicio planificado con pedigrí comprobado.'
	);

	useEffect(() => {
		if (pureRescueBulls.length > 0 && selectedBullIds.length === 0) {
			setSelectedBullIds([pureRescueBulls[0].bull.id]);
		}
	}, [pureRescueBulls, selectedBullIds.length]);

	useEffect(() => {
		if (!open) return;
		const randomSuffix = Math.floor(1000 + Math.random() * 9000);
		setOrderCode(`RESCUE-FX0-${randomSuffix}`);
		if (batches.length > 0 && selectedBatchId === '') {
			const femaleBatchIds = selectedFemaleRecords.map((r) => r.batch_id).filter((id): id is number => id !== null);
			const preferred = batches.find((b) => femaleBatchIds.includes(b.id));
			setSelectedBatchId((preferred ?? batches[0]).id);
		}
	}, [open, batches, selectedBatchId, selectedFemaleRecords]);

	const handleToggleBull = (bullId: number) => {
		if (serviceType === 'single') {
			setSelectedBullIds([bullId]);
		} else {
			setSelectedBullIds((prev) => (prev.includes(bullId) ? prev.filter((id) => id !== bullId) : [...prev, bullId]));
		}
	};

	const handleCreateOrder = async () => {
		if (!selectedBatchId || selectedBullIds.length === 0 || femaleIds.length === 0) {
			toast.error('Complete lote destino, toros y vientres.');
			return;
		}
		try {
			await createOrderMutation.mutateAsync({
				batch_id: Number(selectedBatchId),
				code: orderCode.trim() || `RESCUE-${Date.now()}`,
				planned_start_date: startDate,
				observations: observations.trim(),
				male_caravan_ids: selectedBullIds,
				female_caravan_ids: femaleIds,
				service_type: serviceType,
				is_controlled_service: serviceType === 'single',
				female_sire_assignments: femaleIds.map((fId) => ({ female_caravan_id: fId, assigned_male_caravan_id: selectedBullIds[0] })),
			});
			toast.success(`Orden de Rescate "${orderCode}" creada exitosamente`);
			onSuccess?.();
			onClose();
		} catch (error: any) {
			toast.error(error.response?.data?.message || 'Error al crear la orden de rescate');
		}
	};

	return (
		<Dialog
			open={open}
			onClose={createOrderMutation.isPending ? undefined : onClose}
			maxWidth="lg"
			fullWidth
			PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
		>
			<DialogTitle sx={{ p: 2, px: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
				<Box>
					<Typography variant="h6" sx={{ fontSize: 'section', fontWeight: 600 }}>
						Planificar Orden de Rescate Exogámico ({femaleIds.length} vientres)
					</Typography>
					<Typography variant="caption" color="text.secondary">
						Solo se recomiendan toros con exogamia verificada (NONE, Fx = 0.0%); pedigríes incompletos (UNKNOWN) nunca se asumen como 0.0%.
					</Typography>
				</Box>
				<IconButton onClick={onClose} disabled={createOrderMutation.isPending} sx={{ color: 'primary.main' }}>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</DialogTitle>

			<DialogContent sx={{ p: 3 }}>
				<Stack spacing={2.5}>
					<Paper variant="outlined" sx={{ borderRadius: '6px', overflow: 'hidden' }}>
						<TableContainer sx={{ maxHeight: 170 }}>
							<Table size="small" stickyHeader>
								<TableHead>
									<TableRow>
										<TableCell sx={{ fontWeight: 600, fontSize: 'support' }}>Caravana</TableCell>
										<TableCell sx={{ fontWeight: 600, fontSize: 'support' }}>Categoría / Raza</TableCell>
										<TableCell sx={{ fontWeight: 600, fontSize: 'support' }}>Lote actual</TableCell>
										<TableCell sx={{ fontWeight: 600, fontSize: 'support' }}>Consanguinidad Madre (Fx)</TableCell>
									</TableRow>
								</TableHead>
								<TableBody>
									{selectedFemaleRecords.map((f) => {
										const palette = getRiskPalette(f.risk, isDark);
										return (
											<TableRow key={f.id} hover>
												<TableCell sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{formatNodeTag(f.identification, f.label)}</TableCell>
												<TableCell>{f.category || 'Vientre'} • {f.breed || 'Sin raza'}</TableCell>
												<TableCell>{f.batch || '—'}</TableCell>
												<TableCell>
													<Chip size="small" label={formatInbreedingBadge(f.f, f.risk, f.f_min, f.f_max)} sx={{ fontWeight: 600, bgcolor: palette.bg, color: palette.text, border: '1px solid', borderColor: palette.border }} />
												</TableCell>
											</TableRow>
										);
									})}
								</TableBody>
							</Table>
						</TableContainer>
					</Paper>

					<Stack spacing={1.5}>
						<RadioGroup row value={serviceType} onChange={(e) => {
							const val = e.target.value as 'single' | 'rotation';
							setServiceType(val);
							if (val === 'single' && selectedBullIds.length > 1) setSelectedBullIds([selectedBullIds[0]]);
						}}>
							<FormControlLabel value="single" control={<Radio size="small" />} label="Servicio individual (1 toro)" />
							<FormControlLabel value="rotation" control={<Radio size="small" />} label="Rotación de toros" />
						</RadioGroup>

						{loadingBulls || loadingSim ? (
							<Box sx={{ p: 3, display: 'flex', justifyContent: 'center', gap: 1.5 }}>
								<CircularProgress size={22} />
								<Typography variant="body2" color="text.secondary">Buscando toros con exogamia verificada...</Typography>
							</Box>
						) : pureRescueBulls.length > 0 ? (
							<Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 1.5 }}>
								{pureRescueBulls.map(({ bull }) => {
									const isSelected = selectedBullIds.includes(bull.id);
									return (
										<Paper
											key={bull.id}
											variant="outlined"
											onClick={() => handleToggleBull(bull.id)}
											sx={{
												p: 1.5,
												borderRadius: '6px',
												cursor: 'pointer',
												borderColor: isSelected ? 'primary.main' : 'divider',
												bgcolor: isSelected ? 'action.selected' : 'background.paper',
											}}
										>
											<Stack direction="row" justifyContent="space-between" alignItems="center">
												<Stack direction="row" spacing={1} alignItems="center">
													{serviceType === 'single' ? <Radio checked={isSelected} size="small" sx={{ p: 0 }} /> : <Checkbox checked={isSelected} size="small" sx={{ p: 0 }} />}
													<Typography sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{formatNodeTag(bull.identification, bull.label)}</Typography>
												</Stack>
												<Chip size="small" color="success" label="Fx 0.0% verificado" sx={{ fontWeight: 600, height: 20, fontSize: 'min' }} />
											</Stack>
											<Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
												{bull.breed || 'Sin raza'} • {bull.batch_name || 'Sin lote'}
											</Typography>
										</Paper>
									);
								})}
							</Box>
						) : (
							<Alert severity="warning" sx={{ borderRadius: '6px', fontSize: 'support', py: 0.5 }}>
								No hay toros con exogamia verificada (`NONE`) para todas las hembras seleccionadas.
								{unverifiedZeroCount > 0 && ` (${unverifiedZeroCount} toro(s) tienen pedigrí insuficiente UNKNOWN y no garantizan 0.0%).`}
							</Alert>
						)}
					</Stack>

					<Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr 1fr' }, gap: 2 }}>
						<TextField label="Código de orden" variant="filled" size="small" fullWidth value={orderCode} onChange={(e) => setOrderCode(e.target.value)} InputProps={{ sx: { bgcolor: 'action.hover' } }} />
						<TextField label="Fecha planificada" variant="filled" type="date" size="small" fullWidth value={startDate} onChange={(e) => setStartDate(e.target.value)} InputLabelProps={{ shrink: true }} InputProps={{ sx: { bgcolor: 'action.hover' } }} />
						<FormControl size="small" variant="filled" fullWidth sx={{ bgcolor: 'action.hover' }}>
							<InputLabel>Lote destino</InputLabel>
							<Select value={selectedBatchId} onChange={(e) => setSelectedBatchId(Number(e.target.value))}>
								{batches.map((b) => <MenuItem key={b.id} value={b.id}>{b.name}</MenuItem>)}
							</Select>
						</FormControl>
					</Box>

					<TextField label="Observaciones" variant="filled" multiline rows={2} size="small" fullWidth value={observations} onChange={(e) => setObservations(e.target.value)} InputProps={{ sx: { bgcolor: 'action.hover' } }} />
				</Stack>
			</DialogContent>

			<DialogActions sx={{ p: 2, px: 3, bgcolor: 'background.default', borderTop: 1, borderColor: 'divider', justifyContent: 'space-between' }}>
				<Button variant="text" onClick={onClose} disabled={createOrderMutation.isPending} sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}>
					Cancelar
				</Button>
				<Button
					variant="contained"
					onClick={() => void handleCreateOrder()}
					disabled={createOrderMutation.isPending || selectedBullIds.length === 0 || !selectedBatchId}
					sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', px: 3.5, fontWeight: 600, borderRadius: '6px', textTransform: 'none', boxShadow: 'none' }}
				>
					{createOrderMutation.isPending ? 'Creando orden...' : `Crear orden de rescate (${selectedBullIds.length} toro(s))`}
				</Button>
			</DialogActions>
		</Dialog>
	);
}

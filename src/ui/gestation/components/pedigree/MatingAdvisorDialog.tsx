import { useEffect, useMemo, useState } from 'react';
import {
	Alert,
	Autocomplete,
	Box,
	Button,
	Chip,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Divider,
	IconButton,
	Paper,
	Stack,
	TextField,
	Typography,
	useTheme,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { isBreedingCandidate } from '@/core/caravans/domain/rules/isBreedingCandidate';
import { formatInbreedingBadge } from '@/core/genetics';
import { useCaravansSummary } from '@/features/caravans/hooks/useCaravansSummary';
import { useKinship, usePedigree } from '@/features/genetics/hooks';
import { formatNodeTag, getRiskPalette } from './pedigreeRiskTheme';

interface CandidateOption {
	id: number;
	label: string;
	subtitle: string;
}

interface MatingAdvisorDialogProps {
	open: boolean;
	onClose: () => void;
	initialDamId?: number | null;
	initialSireId?: number | null;
}

export default function MatingAdvisorDialog({
	open,
	onClose,
	initialDamId = null,
	initialSireId = null,
}: MatingAdvisorDialogProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';

	const [damSearch, setDamSearch] = useState('');
	const [sireSearch, setSireSearch] = useState('');
	const [selectedDam, setSelectedDam] = useState<CandidateOption | null>(null);
	const [selectedSire, setSelectedSire] = useState<CandidateOption | null>(null);

	const { data: femalesPage, isFetching: loadingFemales } = useCaravansSummary({
		scope: 'own',
		sex: 'H',
		search: damSearch,
		perPage: 50,
		enabled: open,
	});
	const { data: malesPage, isFetching: loadingMales } = useCaravansSummary({
		scope: 'own',
		sex: 'M',
		search: sireSearch,
		perPage: 50,
		enabled: open,
	});

	const { data: initialDamPedigree } = usePedigree(initialDamId, 1, open && Boolean(initialDamId));
	const { data: initialSirePedigree } = usePedigree(initialSireId, 1, open && Boolean(initialSireId));

	const femaleOptions = useMemo<CandidateOption[]>(() => {
		const list = (femalesPage?.data ?? [])
			.filter((c) => isBreedingCandidate(c) && c.reproductive_status !== 'NOT_APPLICABLE' && !c.is_dead && !c.exit)
			.map((c) => ({
				id: c.id,
				label: formatNodeTag(c.identification, c.label),
				subtitle: `${c.category || 'Vientre'} (${c.breed || 'Sin raza'})`,
			}));
		if (selectedDam && !list.some((o) => o.id === selectedDam.id)) list.unshift(selectedDam);
		return list;
	}, [femalesPage?.data, selectedDam]);

	const maleOptions = useMemo<CandidateOption[]>(() => {
		const list = (malesPage?.data ?? [])
			.filter((c) => isBreedingCandidate(c) && c.reproductive_status !== 'NOT_APPLICABLE' && !c.is_dead && !c.exit)
			.map((c) => ({
				id: c.id,
				label: formatNodeTag(c.identification, c.label),
				subtitle: `${c.category || 'Toro'} (${c.breed || 'Sin raza'})`,
			}));
		if (selectedSire && !list.some((o) => o.id === selectedSire.id)) list.unshift(selectedSire);
		return list;
	}, [malesPage?.data, selectedSire]);

	useEffect(() => {
		if (!open) return;
		if (!initialDamId) setSelectedDam(null);
		else if (initialDamPedigree?.animal.sex === 'H') {
			const a = initialDamPedigree.animal;
			setSelectedDam({ id: a.id, label: formatNodeTag(a.identification, a.label), subtitle: `${a.category || 'Vientre'} (${a.breed || 'Sin raza'})` });
		}
	}, [open, initialDamId, initialDamPedigree]);

	useEffect(() => {
		if (!open) return;
		if (!initialSireId) setSelectedSire(null);
		else if (initialSirePedigree?.animal.sex === 'M') {
			const a = initialSirePedigree.animal;
			setSelectedSire({ id: a.id, label: formatNodeTag(a.identification, a.label), subtitle: `${a.category || 'Toro'} (${a.breed || 'Sin raza'})` });
		}
	}, [open, initialSireId, initialSirePedigree]);

	const { data: kinship, isLoading: loadingKinship } = useKinship(
		selectedDam?.id,
		selectedSire?.id,
		open && Boolean(selectedDam) && Boolean(selectedSire)
	);

	const offspring = kinship?.offspring_inbreeding ?? null;
	const riskPalette = offspring ? getRiskPalette(offspring.risk, isDark) : null;

	return (
		<Dialog
			open={open}
			onClose={onClose}
			maxWidth="md"
			fullWidth
			PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
		>
			<DialogTitle sx={{ p: 2, px: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
				<Box>
					<Typography variant="h6" sx={{ fontSize: '1.1rem', fontWeight: 600, color: 'text.primary' }}>
						Simulador de Apareamiento y Parentesco
					</Typography>
					<Typography variant="caption" color="text.secondary">
						Solo animales reproductivos activos (filtrados por categoría reproductiva)
					</Typography>
				</Box>
				<IconButton onClick={onClose} sx={{ color: 'primary.main' }}>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</DialogTitle>

			<DialogContent sx={{ p: 3 }}>
				<Stack spacing={2.5}>
					<Paper variant="outlined" sx={{ p: 2, borderRadius: '8px', bgcolor: isDark ? 'rgba(255,255,255,0.02)' : '#f8fafc' }}>
						<Typography variant="caption" sx={{ fontWeight: 700, mb: 1.5, color: 'text.secondary', textTransform: 'uppercase', display: 'block' }}>
							1. Seleccione la Pareja a Evaluar
						</Typography>
						<Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 1fr' }, gap: 2 }}>
							<Autocomplete
								size="small"
								loading={loadingFemales}
								options={femaleOptions}
								value={selectedDam}
								inputValue={damSearch}
								onInputChange={(_, v, r) => (r === 'input' || r === 'clear') && setDamSearch(v)}
								onChange={(_, v) => setSelectedDam(v)}
								isOptionEqualToValue={(a, b) => a.id === b.id}
								getOptionLabel={(o) => `${o.label} — ${o.subtitle}`}
								renderInput={(params) => (
									<TextField {...params} variant="filled" label="Vientre / Hembra (Madre)" placeholder="Buscar hembra apta..." InputProps={{ ...params.InputProps, sx: { bgcolor: 'action.hover' } }} />
								)}
							/>
							<Autocomplete
								size="small"
								loading={loadingMales}
								options={maleOptions}
								value={selectedSire}
								inputValue={sireSearch}
								onInputChange={(_, v, r) => (r === 'input' || r === 'clear') && setSireSearch(v)}
								onChange={(_, v) => setSelectedSire(v)}
								isOptionEqualToValue={(a, b) => a.id === b.id}
								getOptionLabel={(o) => `${o.label} — ${o.subtitle}`}
								renderInput={(params) => (
									<TextField {...params} variant="filled" label="Reproductor / Macho (Padre)" placeholder="Buscar toro apto..." InputProps={{ ...params.InputProps, sx: { bgcolor: 'action.hover' } }} />
								)}
							/>
						</Box>
					</Paper>

					{loadingKinship ? (
						<Box sx={{ p: 4, display: 'flex', justifyContent: 'center', gap: 1.5 }}>
							<CircularProgress size={24} />
							<Typography variant="body2" color="text.secondary">Calculando parentesco en el grafo genealógico...</Typography>
						</Box>
					) : kinship && offspring && riskPalette ? (
						<Stack spacing={2}>
							<Paper elevation={0} sx={{ p: 2.5, borderRadius: '8px', border: '1.5px solid', borderColor: riskPalette.border, bgcolor: riskPalette.bg }}>
								<Stack spacing={1.5}>
									<Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
										<Box>
											<Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>
												Consanguinidad Proyectada de la Cría (Fx)
											</Typography>
											<Typography variant="h4" sx={{ fontWeight: 900, color: riskPalette.text }}>
												{!kinship.has_sufficient_pedigree || offspring.f === null ? 'Pedigrí insuficiente' : `${offspring.f}%`}
											</Typography>
											<Typography variant="caption" color="text.secondary">
												Parentesco φ: {kinship.kinship !== null ? `${kinship.kinship}%` : 'Sin datos'} · {kinship.relationship_label}
												{kinship.is_lower_bound ? ' (cota inferior)' : ''}
											</Typography>
										</Box>

										<Chip
											label={formatInbreedingBadge(offspring.f, offspring.risk)}
											sx={{ fontWeight: 800, bgcolor: isDark ? 'rgba(255,255,255,0.08)' : '#ffffff', border: '1px solid', borderColor: riskPalette.border, color: riskPalette.text }}
										/>
									</Stack>

									<Divider />

									{!kinship.has_sufficient_pedigree ? (
										<Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
											Al menos uno de los animales no tiene progenitores registrados (G1 = 0%). No se asume exogamia.
										</Typography>
									) : kinship.common_ancestors.length > 0 ? (
										<Box>
											<Typography variant="caption" sx={{ fontWeight: 700, color: 'error.main', display: 'block', mb: 0.5 }}>
												Ancestros Comunes Detectados:
											</Typography>
											<Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
												{kinship.common_ancestors.map((anc, i) => (
													<Chip key={i} size="small" color="error" variant="outlined" label={`${anc.identification ? `#${anc.identification}` : anc.label} (+${anc.contribution}%)`} sx={{ fontWeight: 700 }} />
												))}
											</Stack>
										</Box>
									) : (
										<Typography variant="caption" sx={{ color: 'success.main', fontWeight: 700 }}>
											No se detectan ancestros comunes en las líneas genealógicas conocidas.
										</Typography>
									)}
								</Stack>
							</Paper>

							<Alert
								severity={offspring.risk === 'CRITICAL' || offspring.risk === 'HIGH' ? 'error' : offspring.risk === 'MODERATE' ? 'warning' : offspring.risk === 'UNKNOWN' ? 'info' : 'success'}
								sx={{ borderRadius: '8px', fontSize: '0.8rem', py: 0.5 }}
							>
								<Typography variant="subtitle2" sx={{ fontWeight: 800 }}>{offspring.risk_label}</Typography>
								<Typography variant="body2">{offspring.field_action}</Typography>
							</Alert>
						</Stack>
					) : (
						<Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: '8px', borderStyle: 'dashed', color: 'text.secondary' }}>
							<Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Seleccione un Vientre y un Reproductor</Typography>
							<Typography variant="caption" sx={{ display: 'block', mt: 0.5 }}>
								El motor calculará el coeficiente de parentesco φ(A, B) y la consanguinidad proyectada de la cría.
							</Typography>
						</Paper>
					)}
				</Stack>
			</DialogContent>

			<DialogActions sx={{ p: 2, px: 3, bgcolor: 'background.default', borderTop: 1, borderColor: 'divider', justifyContent: 'space-between' }}>
				<Button
					variant="text"
					onClick={() => {
						setSelectedDam(null);
						setSelectedSire(null);
					}}
					disabled={!selectedDam && !selectedSire}
					sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}
				>
					Limpiar Selección
				</Button>
				<Button
					variant="contained"
					onClick={onClose}
					sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', px: 3.5, fontWeight: 700, borderRadius: '6px', textTransform: 'none', boxShadow: 'none' }}
				>
					Cerrar
				</Button>
			</DialogActions>
		</Dialog>
	);
}

import React, { useMemo, useState } from 'react';
import {
	Alert,
	Box,
	CircularProgress,
	InputAdornment,
	Paper,
	Radio,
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
import { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { partitionFitSires, resolveSireAdmission } from '@/core/caravans/domain/rules/resolveSireAdmission';
import { useMatingSimulation } from '@/features/genetics/hooks';
import { usePreServiceBulls } from '@/features/gestation/hooks/usePreServiceBulls';
import { useBusyBulls } from '@/features/gestation/hooks/useServiceOrderIssuance';
import SireAdmissionChip from '@/ui/batches/components/dialogs/start-service/SireAdmissionChip';
import BusyBullChip from '@/ui/gestation/components/service-orders/BusyBullChip';
import HealthRetirementChip from '@/ui/gestation/components/service-orders/health-retirement/HealthRetirementChip';
import { useHealthRetirementGate } from '@/ui/gestation/components/service-orders/health-retirement/useHealthRetirementGate';
import UnfitSiresNote from '@/ui/gestation/components/service-orders/UnfitSiresNote';
import { formatRiskSeverityLabel } from '../../service-orders/dialogs/create-order-v2/inbreedingRisk';

interface ReplacementBullSelectorProps {
	selectedReplacementId: number | null;
	onSelectReplacementId: (id: number) => void;
	excludeCaravanIds: number[];
	allCaravans: Caravan[];
	batchId?: number;
	femaleCaravanIds?: number[];
}

export const ReplacementBullSelector: React.FC<ReplacementBullSelectorProps> = ({
	selectedReplacementId,
	onSelectReplacementId,
	excludeCaravanIds,
	allCaravans,
	batchId,
	femaleCaravanIds,
}) => {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const [search, setSearch] = useState('');

	const { data: preServiceBulls = [] } = usePreServiceBulls();
	const { data: busyBulls } = useBusyBulls();
	const healthGate = useHealthRetirementGate();
	const pick = (id: number) => healthGate.guard(id, () => onSelectReplacementId(id));

	const bullHealthMap = useMemo(() => new Map(preServiceBulls.map((b) => [b.caravan_id, b])), [preServiceBulls]);

	const { fit: candidateMales, unfitCount } = useMemo(() => {
		const males = allCaravans.filter(
			(c) => (c.sex === 'M' || (c.sex as string) === 'MACHO') && !excludeCaravanIds.includes(c.id)
		);
		return partitionFitSires(males, bullHealthMap);
	}, [allCaravans, excludeCaravanIds, bullHealthMap]);

	const filteredCandidates = useMemo(() => {
		if (!search.trim()) return candidateMales;
		const q = search.toLowerCase();
		return candidateMales.filter(
			(m) =>
				m.identification?.toLowerCase().includes(q) ||
				m.batch_name?.toLowerCase().includes(q) ||
				m.breed?.toLowerCase().includes(q)
		);
	}, [candidateMales, search]);

	const selectedBullObject = useMemo(
		() => candidateMales.find((c) => c.id === selectedReplacementId) || null,
		[candidateMales, selectedReplacementId]
	);

	const simParams = useMemo(() => {
		if (!selectedReplacementId) return null;
		if (femaleCaravanIds && femaleCaravanIds.length > 0) {
			return { bull_ids: [selectedReplacementId], female_ids: femaleCaravanIds };
		}
		if (batchId) {
			return { bull_ids: [selectedReplacementId], batch_id: batchId };
		}
		return null;
	}, [selectedReplacementId, femaleCaravanIds, batchId]);

	const { data: sim, isFetching: loadingInbreeding } = useMatingSimulation(simParams, Boolean(simParams));
	const riskyPairs = sim?.risky_pairs ?? [];

	return (
		<Stack spacing={2}>
			<Box>
				<Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
					Seleccione el Reproductor Suplente (Entrante) *
				</Typography>
				<Typography variant="caption" sx={{ color: 'text.secondary' }}>
					Sólo se listan toros aptos para reproducción; uno que sirve en otra orden activa no puede entrar.
				</Typography>
			</Box>

			<TextField
				fullWidth
				size="small"
				placeholder="Buscar reproductor por caravana, raza o lote..."
				value={search}
				onChange={(e) => setSearch(e.target.value)}
				variant="filled"
				InputProps={{
					disableUnderline: true,
					startAdornment: (
						<InputAdornment position="start">
							<FuseSvgIcon size={18}>heroicons-outline:magnifying-glass</FuseSvgIcon>
						</InputAdornment>
					),
					sx: { borderRadius: '8px', bgcolor: 'action.hover' },
				}}
			/>

			<UnfitSiresNote count={unfitCount} />

			<Paper elevation={0} sx={{ borderRadius: '8px', border: 1, borderColor: 'divider', overflow: 'hidden' }}>
				<TableContainer sx={{ maxHeight: 260 }}>
					<Table size="small" stickyHeader>
						<TableHead>
							<TableRow>
								<TableCell padding="checkbox" sx={{ bgcolor: isDark ? 'background.paper' : '#f8fafc' }} />
								<TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', bgcolor: isDark ? 'background.paper' : '#f8fafc' }}>Caravana</TableCell>
								<TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', bgcolor: isDark ? 'background.paper' : '#f8fafc' }}>Lote Actual</TableCell>
								<TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', bgcolor: isDark ? 'background.paper' : '#f8fafc', textAlign: 'center' }}>Circ. Escrotal</TableCell>
								<TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', bgcolor: isDark ? 'background.paper' : '#f8fafc', textAlign: 'center' }}>Aptitud</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{filteredCandidates.length === 0 ? (
								<TableRow>
									<TableCell colSpan={5} sx={{ textAlign: 'center', py: 3, color: 'text.secondary' }}>
										No se encontraron toros suplentes disponibles para el reemplazo.
									</TableCell>
								</TableRow>
							) : (
								filteredCandidates.map((male) => {
									const isSelected = selectedReplacementId === male.id;
									const health = bullHealthMap.get(male.id);
									const busy = busyBulls?.get(male.id);
									const isFree = busy === undefined;
									const scrotalCm = health?.scrotal_circumference_cm ?? '—';

									return (
										<TableRow
											key={male.id}
											hover
											onClick={() => isFree && pick(male.id)}
											sx={{
												cursor: isFree ? 'pointer' : 'not-allowed',
												bgcolor: isSelected ? (isDark ? 'rgba(10, 110, 209, 0.12)' : '#f0f7ff') : 'inherit',
												opacity: isFree ? 1 : 0.6,
											}}
										>
											<TableCell padding="checkbox">
												<Radio checked={isSelected} disabled={!isFree} onChange={() => pick(male.id)} size="small" />
											</TableCell>
											<TableCell sx={{ py: 1 }}>
												<Typography sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.82rem', color: 'primary.main' }}>
													#{male.identification}
												</Typography>
												<Typography variant="caption" sx={{ color: 'text.secondary' }}>
													{male.breed || 'Sin raza'} • {male.current_weight ? `${male.current_weight} kg` : '—'}
												</Typography>
											</TableCell>
											<TableCell sx={{ py: 1 }}>
												<Typography variant="body2" sx={{ fontSize: '0.78rem', fontWeight: 500 }}>{male.batch_name || '—'}</Typography>
											</TableCell>
											<TableCell sx={{ py: 1, textAlign: 'center' }}>
												<Typography sx={{ fontWeight: 600, fontSize: '0.78rem' }}>{scrotalCm !== '—' ? `${scrotalCm} cm` : '—'}</Typography>
											</TableCell>
											<TableCell sx={{ py: 1, textAlign: 'center' }}>
												{busy ? <BusyBullChip busy={busy} /> : healthGate.retiredFor(male.id) && !isSelected ? <HealthRetirementChip bull={healthGate.retiredFor(male.id)!} /> : <SireAdmissionChip admission={resolveSireAdmission(male, health)} />}
											</TableCell>
										</TableRow>
									);
								})
							)}
						</TableBody>
					</Table>
				</TableContainer>
			</Paper>

			{selectedBullObject && (
				<Alert severity="success" icon={<FuseSvgIcon size={20}>heroicons-outline:check-circle</FuseSvgIcon>} sx={{ borderRadius: '8px', fontSize: '0.8rem', py: 0.5 }}>
					Reproductor seleccionado: <strong>#{selectedBullObject.identification}</strong> ({selectedBullObject.breed || 'Sin raza'}
					{selectedBullObject.current_weight ? `, ${selectedBullObject.current_weight} kg` : ''}) ingresará al lote de servicio.
				</Alert>
			)}

			{selectedReplacementId && loadingInbreeding && (
				<Alert severity="info" icon={<CircularProgress size={16} />} sx={{ borderRadius: '8px', fontSize: '0.8rem', py: 0.5 }}>
					Verificando riesgo de consanguinidad con los vientres del lote...
				</Alert>
			)}

			{selectedReplacementId && !loadingInbreeding && riskyPairs.length > 0 && (
				<Alert severity="warning" sx={{ borderRadius: '8px', fontSize: '0.8rem', py: 0.5 }}>
					<Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 700 }}>
						{riskyPairs.length} vientre(s) del lote con riesgo de consanguinidad con este suplente
					</Typography>
					<Stack sx={{ my: 0.5 }}>
						{riskyPairs.slice(0, 5).map((pair) => (
							<span key={`${pair.bull_id}-${pair.female_id}`}>
								{pair.female_label} × {pair.bull_label} · Fx {pair.f ?? '—'}% ({formatRiskSeverityLabel(pair.risk)})
							</span>
						))}
						{riskyPairs.length > 5 && <span>y {riskyPairs.length - 5} más.</span>}
					</Stack>
					Podés confirmar la sustitución igual o seleccionar otro toro suplente.
				</Alert>
			)}
			{healthGate.dialog}
		</Stack>
	);
};

export default ReplacementBullSelector;

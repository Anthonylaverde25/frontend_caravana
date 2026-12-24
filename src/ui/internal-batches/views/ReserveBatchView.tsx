'use client';

import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import ViewLayout from 'src/components/ViewLayout';
import { Box, Button, Chip, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { InbreedingListItem } from '@/core/genetics';
import { useCompany } from '@/contexts/CompanyContext';
import { useReserveBatch } from '@/features/batches/hooks/useReserveBatch';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { useInbreedingList } from '@/features/genetics/hooks';
import ReserveCaravanDataTable from '../components/ReserveCaravanDataTable';

export interface ReserveBatchViewProps {
	subHeader?: React.ReactNode;
}

function ReserveBatchView({ subHeader }: ReserveBatchViewProps = {}) {
	const navigate = useNavigate();

	const { activeCompanyId } = useCompany();
	const { data: reserveBatch, isLoading: isLoadingBatch } = useReserveBatch();
	const { data: caravans = [], isLoading: isLoadingCaravans } = useCaravans(activeCompanyId);
	const { data: inbreedingData } = useInbreedingList(
		{ batch_id: reserveBatch?.id, in_herd_only: 1, per_page: 200 },
		Boolean(reserveBatch?.id)
	);

	const inbreedingByCaravanId = useMemo(() => {
		const map = new Map<number, InbreedingListItem>();
		(inbreedingData?.data ?? []).forEach((item) => map.set(item.id, item));
		return map;
	}, [inbreedingData?.data]);

	const reserveCaravans = useMemo(() => {
		if (!reserveBatch) return [];
		return caravans.filter((c) => c.batch_id === reserveBatch.id);
	}, [caravans, reserveBatch]);

	const metrics = useMemo(() => {
		const total = reserveCaravans.length;
		const females = reserveCaravans.filter((c) => c.sex === 'H').length;
		const males = reserveCaravans.filter((c) => c.sex === 'M').length;
		const totalWeight = reserveCaravans.reduce((sum, c) => sum + (c.entry_weight || 0), 0);
		const avgWeight = total > 0 ? (totalWeight / total).toFixed(1) : '0';
		return { total, females, males, avgWeight };
	}, [reserveCaravans]);

	if (isLoadingBatch || isLoadingCaravans) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', gap: 2 }}>
				<CircularProgress />
				<Typography variant="body1" color="text.secondary" sx={{ fontWeight: 600 }}>
					Cargando Lote Reserva e inventario de animales apartados...
				</Typography>
			</Box>
		);
	}

	return (
		<ViewLayout
			title="Lote Reserva | Animales Apartados"
			subtitle="Lote interno protegido del sistema para animales apartados por consanguinidad, descarte reproductivo o reserva genética."
			subHeader={subHeader}
			actions={
				<Stack direction="row" spacing={1.5} alignItems="center">
					<Chip
						icon={<FuseSvgIcon size={16}>heroicons-outline:shield-check</FuseSvgIcon>}
						label="Lote del Sistema (Inmutable)"
						variant="filled"
						sx={{ fontWeight: 600, fontSize: 'min', bgcolor: 'primary.main', color: 'primary.contrastText' }}
					/>
					<Button
						variant="contained"
						color="primary"
						startIcon={<FuseSvgIcon size={18}>heroicons-outline:academic-cap</FuseSvgIcon>}
						onClick={() => navigate('/gestation/pedigree')}
						sx={{ fontWeight: 600, textTransform: 'none', borderRadius: '6px', boxShadow: 'none' }}
					>
						Apartar Más desde Pedigree
					</Button>
				</Stack>
			}
		>
			<Stack spacing={3}>
				<Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: { xs: 1, sm: 2 } }}>
					<Paper elevation={0} sx={{ p: 2, borderRadius: '8px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
						<Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, }}>Animales en Reserva</Typography>
						<Typography variant="h5" sx={{ fontWeight: 600, color: 'primary.main', mt: 0.5 }}>{metrics.total} cabezas</Typography>
					</Paper>
					<Paper elevation={0} sx={{ p: 2, borderRadius: '8px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
						<Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, }}>Hembras Apartadas</Typography>
						<Typography variant="h5" sx={{ fontWeight: 600, color: 'secondary.main', mt: 0.5 }}>{metrics.females} hembras (♀)</Typography>
					</Paper>
					<Paper elevation={0} sx={{ p: 2, borderRadius: '8px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
						<Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, }}>Machos Apartados</Typography>
						<Typography variant="h5" sx={{ fontWeight: 600, color: 'info.main', mt: 0.5 }}>{metrics.males} machos (♂)</Typography>
					</Paper>
					<Paper elevation={0} sx={{ p: 2, borderRadius: '8px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
						<Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, }}>Peso Promedio en Reserva</Typography>
						<Typography variant="h5" sx={{ fontWeight: 600, color: 'text.primary', mt: 0.5 }}>{metrics.avgWeight} kg / cab</Typography>
					</Paper>
				</Box>

				<Paper
					elevation={0}
					sx={{
						p: 2,
						borderRadius: '6px',
						border: '1px solid',
						borderColor: 'divider',
						bgcolor: 'primary.soft',
						borderLeft: '4px solid', borderLeftColor: 'primary.main',
					}}
				>
					<Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
						Inventario de Animales Aislados del Rodeo Activo
					</Typography>
					<Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 'support', mt: 0.3 }}>
						Los animales listados en esta vista fueron transferidos al Lote Reserva para evitar emparejamientos con alta consanguinidad, para engorde o para faena.
					</Typography>
				</Paper>

				{reserveCaravans.length > 0 ? (
					<ReserveCaravanDataTable caravans={reserveCaravans} inbreedingByCaravanId={inbreedingByCaravanId} />
				) : (
					<Paper elevation={0} sx={{ p: 6, textAlign: 'center', borderRadius: '8px', border: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
						<Box sx={{ mb: 2, display: 'flex', justifyContent: 'center' }}>
							<FuseSvgIcon size={48} color="disabled">heroicons-outline:archive-box</FuseSvgIcon>
						</Box>
						<Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary', mb: 1 }}>
							No hay animales apartados en este momento
						</Typography>
						<Button
							variant="contained"
							color="primary"
							startIcon={<FuseSvgIcon size={18}>heroicons-outline:academic-cap</FuseSvgIcon>}
							onClick={() => navigate('/gestation/pedigree')}
							sx={{ fontWeight: 600, textTransform: 'none', px: 3 }}
						>
							Ir a Pedigree & Genealogía
						</Button>
					</Paper>
				)}
			</Stack>
		</ViewLayout>
	);
}

export default ReserveBatchView;

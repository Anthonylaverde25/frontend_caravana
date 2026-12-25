import { useMemo, useState } from 'react';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from 'src/components/ViewLayout';
import { useCompany } from '@/contexts/CompanyContext';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { useServiceOrders } from '@/features/gestation/hooks/useServiceOrders';
import ServiceOrderDetailDrawer from '@/ui/gestation/components/service-order-drawer/ServiceOrderDetailDrawer';
import HerdCaravanDialogs from '@/ui/herd/components/shared/HerdCaravanDialogs';
import HerdBatchListSkeleton from '@/ui/herd/components/list/HerdBatchListSkeleton';
import { useHerdCaravanDialogs } from '@/ui/herd/hooks/useHerdCaravanDialogs';
import GestationKpiCards from '../components/dashboard/GestationKpiCards';
import GestationBatchRow from '../components/list/GestationBatchRow';
import GestationFiltersBar from '../components/list/GestationFiltersBar';
import { useGestationBatchGroups } from '../components/list/useGestationBatchGroups';
import GestationTablePanel from '../components/list/table/GestationTablePanel';
import ListingLayoutToggle from '@/components/data-table/ListingLayoutToggle';
import { useListingLayout } from '@/components/data-table/useListingLayout';

/**
 * GestationListView Component
 * Renders the gestational monitoring batches and their pregnant females using the canonical
 * expandable batch card pattern from /herd.
 */
function GestationListView() {
	const navigate = useNavigate();
	const { activeCompanyId } = useCompany();
	const dialogs = useHerdCaravanDialogs();
	const [layout] = useListingLayout();
	const [openServiceOrderId, setOpenServiceOrderId] = useState<number | null>(null);

	const { data: caravans = [], isLoading: isLoadingCaravans } = useCaravans(activeCompanyId);
	const { data: batches = [], isLoading: isLoadingBatches } = useBatches(undefined, undefined, 'own');
	const { data: serviceOrders = [] } = useServiceOrders();

	const ownBatches = useMemo(
		() => (Array.isArray(batches) ? batches.filter((b) => b && b.provider_id == null) : []),
		[batches]
	);

	const openServiceOrder = useMemo(
		() => serviceOrders.find((o) => o.id === openServiceOrderId) ?? null,
		[serviceOrders, openServiceOrderId]
	);

	const listing = useGestationBatchGroups(caravans, ownBatches);
	const { filters, setFilters, resetFilters, activeFiltersCount, allBatchGroups, filteredGroups } = listing;
	const isLoading = isLoadingCaravans && isLoadingBatches;

	const selectedCaravanId = dialogs.viewing?.id ?? null;

	return (
		<ViewLayout
			title="Monitoreo Gestacional por Lotes"
			subtitle="Tus lotes con vientres gestantes y sus próximos partos en un solo lugar. Expandí un lote para revisar su estado obstétrico."
			actions={
				<>
					<ListingLayoutToggle listLabel="Tarjetas" />
					<Button
						variant="text"
						startIcon={<FuseSvgIcon size={20}>heroicons-outline:arrow-left</FuseSvgIcon>}
						onClick={() => navigate('/gestation')}
						sx={{ textTransform: 'none', fontWeight: 600, color: 'primary.main' }}
					>
						Volver al Dashboard
					</Button>
				</>
			}
		>
			{layout === 'table' && !isLoading ? (
				<GestationTablePanel
					listing={listing}
					selectedCaravanId={selectedCaravanId}
					onViewCaravan={dialogs.openView}
					onEditCaravan={dialogs.openEdit}
					onWeighCaravan={dialogs.openWeigh}
					onAbortCaravan={dialogs.openAbort}
					onOpenServiceOrder={setOpenServiceOrderId}
				/>
			) : (
				<>
					<GestationKpiCards caravans={caravans} />

					<Box component="main">
						<Paper
							elevation={0}
							sx={{ borderRadius: '8px', border: 1, borderColor: 'divider', overflow: 'hidden' }}
						>
							{isLoading ? (
								<HerdBatchListSkeleton />
							) : (
								<Box sx={{ width: '100%' }}>
									<GestationFiltersBar
										filters={filters}
										activeFiltersCount={activeFiltersCount}
										onSearchChange={(search) => setFilters((prev) => ({ ...prev, search }))}
										onStageChange={(stage) => setFilters((prev) => ({ ...prev, stage }))}
										onRiskChange={(risk) => setFilters((prev) => ({ ...prev, risk }))}
										onAlertFilterChange={(alertFilter) => setFilters((prev) => ({ ...prev, alertFilter }))}
										onResetFilters={resetFilters}
									/>

									<Box sx={{ p: { xs: 2, md: 3 }, bgcolor: 'background.default' }}>
										{filteredGroups.length > 0 ? (
											<Stack spacing={1.5}>
												<Typography
													variant="caption"
													sx={{ color: 'text.secondary', textAlign: 'right' }}
												>
													{`${filteredGroups.length} de ${allBatchGroups.length} lotes con gestación`}
													{activeFiltersCount > 0 &&
														` · ${activeFiltersCount} filtro${activeFiltersCount > 1 ? 's' : ''} aplicado${activeFiltersCount > 1 ? 's' : ''}`}
												</Typography>
												{filteredGroups.map((group, index) => (
													<GestationBatchRow
														key={String(group.id)}
														group={group}
														defaultExpanded={index === 0}
														selectedCaravanId={selectedCaravanId}
														onViewCaravan={dialogs.openView}
														onEditCaravan={dialogs.openEdit}
														onWeighCaravan={dialogs.openWeigh}
														onAbortCaravan={dialogs.openAbort}
														onOpenServiceOrder={setOpenServiceOrderId}
													/>
												))}
											</Stack>
										) : (
											<Paper
												elevation={0}
												sx={{
													p: 5,
													textAlign: 'center',
													borderRadius: '10px',
													border: 1,
													borderColor: 'divider',
													bgcolor: 'background.paper'
												}}
											>
												<Typography
													variant="subtitle1"
													sx={{ fontWeight: 600 }}
												>
													{activeFiltersCount > 0
														? 'No se encontraron vientres gestantes con los filtros seleccionados'
														: 'No hay vientres en gestación activa registrados'}
												</Typography>
												<Typography
													variant="body2"
													color="text.secondary"
													sx={{ mt: 0.5 }}
												>
													{activeFiltersCount > 0
														? 'Probá limpiar los filtros para ver todos los lotes con preñeces activas.'
														: 'Los lotes aparecerán aquí automáticamente cuando se registren diagnósticos de preñez.'}
												</Typography>
												{activeFiltersCount > 0 && (
													<Button
														variant="outlined"
														size="small"
														onClick={resetFilters}
														sx={{
															mt: 2,
															textTransform: 'none',
															fontWeight: 600,
															borderRadius: '6px'
														}}
													>
														Limpiar filtros
													</Button>
												)}
											</Paper>
										)}
									</Box>
								</Box>
							)}
						</Paper>
					</Box>
				</>
			)}

			<HerdCaravanDialogs
				dialogs={dialogs}
				ownBatches={ownBatches}
			/>
			<ServiceOrderDetailDrawer
				open={openServiceOrder !== null}
				onClose={() => setOpenServiceOrderId(null)}
				order={openServiceOrder}
				caravans={caravans}
				batches={ownBatches}
				onNavigateToServiceOrders={() => navigate('/gestation/services/conventional')}
			/>
		</ViewLayout>
	);
}

export default GestationListView;

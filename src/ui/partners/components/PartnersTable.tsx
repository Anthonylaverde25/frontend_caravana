import { useState, useMemo, useCallback } from 'react';
import { Box, CircularProgress, Stack, Paper, Typography } from '@mui/material';
import { usePartners } from '@/features/partners/hooks/usePartners';
import { useCreateFarm } from '@/features/partners/hooks/useCreateFarm';
import { FarmFormValues } from './PartnerSchema';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router';
import PartnerFilterBar from './PartnerFilterBar';
import PartnerSelectionBanner from './PartnerSelectionBanner';
import PartnerGroupCard from './PartnerGroupCard';
import PartnersListingTable from './table/PartnersListingTable';
import PartnersTableToolbar from './table/PartnersTableToolbar';
import AddFarmDialog from './AddFarmDialog';
import PartnerRolesDialog, { PartnerRolesTarget } from './PartnerRolesDialog';
import EditPartnerDialog from './EditPartnerDialog';
import PartnerDetailDrawer from './PartnerDetailDrawer';
import { Partner } from '@/core/partners/domain/entities/Partner';
import { usePartnerListFilters } from './usePartnerListFilters';
import { downloadPartnersCsv } from './partnersCsv';
import { useOriginState } from '@/hooks/useBackUrl';
import { useListingLayout } from '@/components/data-table/useListingLayout';
import ListingSkeleton from '@/components/data-table/ListingSkeleton';

/**
 * PartnersTable Component
 * Canonical Container Orchestrator adhering to SRP and Clean Architecture (< 200 lines).
 * As a table (default) or, with `?layout=list`, as one card per partner with its farms.
 */
export function PartnersTable() {
	const navigate = useNavigate();
	const origin = useOriginState();
	const { data: partners = [], isLoading, isError } = usePartners();
	const { mutate: createFarm } = useCreateFarm();
	const { enqueueSnackbar } = useSnackbar();

	// View & Filter States
	const [layout] = useListingLayout();
	const filters = usePartnerListFilters(partners);
	const { searchTerm, selectedStatus, selectedGroup, filteredPartners } = filters;
	const [selectedPartnerIds, setSelectedPartnerIds] = useState<number[]>([]);

	// Dialog States
	const [isAddFarmDialogOpen, setIsAddFarmDialogOpen] = useState(false);
	const [activePartnerId, setActivePartnerId] = useState<number | undefined>();
	const [rolesTarget, setRolesTarget] = useState<PartnerRolesTarget | null>(null);
	// By id: the dialog shows the partner from the refreshed list, so contact changes appear at once.
	const [editTargetId, setEditTargetId] = useState<number | null>(null);
	const editTarget = partners.find((p) => p.id === editTargetId) ?? null;
	const [drawerPartner, setDrawerPartner] = useState<Partner | null>(null);

	const allEligibleIds = useMemo(() => filteredPartners.map((s: any) => s.id), [filteredPartners]);

	const totalFarmsCount = useMemo(() => {
		return filteredPartners.reduce((acc: number, s: any) => acc + (s.farms?.length || 0), 0);
	}, [filteredPartners]);

	// Selection handlers
	const handleTogglePartner = useCallback((id: number) => {
		setSelectedPartnerIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
	}, []);

	const handleToggleSelectAll = useCallback(() => {
		if (selectedPartnerIds.length === allEligibleIds.length && allEligibleIds.length > 0) {
			setSelectedPartnerIds([]);
		} else {
			setSelectedPartnerIds(allEligibleIds);
		}
	}, [selectedPartnerIds, allEligibleIds]);

	// Action triggers
	const handleOpenAddFarm = useCallback((partnerId: number) => {
		setActivePartnerId(partnerId);
		setIsAddFarmDialogOpen(true);
	}, []);

	const handleAddFarm = useCallback(
		(farmData: FarmFormValues) => {
			if (!activePartnerId) return;

			createFarm(
				{ ...farmData, provider_id: activePartnerId },
				{
					onSuccess: () => {
						enqueueSnackbar('Establecimiento añadido correctamente', { variant: 'success' });
					},
					onError: (error: any) => {
						const msg = error.response?.data?.message || 'Error al añadir el establecimiento';
						enqueueSnackbar(msg, { variant: 'error' });
					}
				}
			);
		},
		[activePartnerId, createFarm, enqueueSnackbar]
	);

	const handleViewDetails = useCallback(
		(partnerId: number) => {
			navigate(`/partners/${partnerId}`, { state: origin });
		},
		[navigate, origin]
	);

	const handleExport = useCallback(() => {
		const targetIds = selectedPartnerIds.length > 0 ? selectedPartnerIds : allEligibleIds;
		if (targetIds.length === 0) return;

		downloadPartnersCsv(partners.filter((s) => targetIds.includes(s.id)));
	}, [selectedPartnerIds, allEligibleIds, partners]);

	if (isLoading) {
		return layout === 'table' ? (
			<ListingSkeleton />
		) : (
			<Box className="flex items-center justify-center p-32">
				<CircularProgress />
			</Box>
		);
	}

	if (isError) {
		return (
			<Box className="p-32 text-center text-error border border-error rounded-8 bg-error-50 overflow-hidden">
				<Typography variant="h6">Error al cargar los clientes y proveedores</Typography>
				<Typography variant="body2">Por favor, intente nuevamente más tarde.</Typography>
			</Box>
		);
	}

	return (
		<Box className="w-full">
			{layout === 'table' ? (
				<Stack spacing={1.75}>
					<PartnersTableToolbar
						filtersState={filters}
						selectedCount={selectedPartnerIds.length}
						onExport={handleExport}
					/>
					<PartnersListingTable
						partners={filteredPartners}
						totalPartners={partners.length}
						selectedIds={selectedPartnerIds}
						onToggle={handleTogglePartner}
						onToggleAll={handleToggleSelectAll}
						onOpen={setDrawerPartner}
						onAddFarm={handleOpenAddFarm}
						onViewDetails={handleViewDetails}
						onEditRoles={setRolesTarget}
						onEdit={(p: Partner) => setEditTargetId(p.id)}
					/>
				</Stack>
			) : (
				<>
					<PartnerFilterBar
						searchTerm={searchTerm}
						onSearchChange={filters.setSearchTerm}
						selectedGroup={selectedGroup}
						onGroupChange={filters.setSelectedGroup}
						groupCounts={filters.groupCounts}
						selectedStatus={selectedStatus}
						onStatusChange={filters.setSelectedStatus}
						totalPartnersCount={filteredPartners.length}
						totalFarmsCount={totalFarmsCount}
						isAllSelected={selectedPartnerIds.length === allEligibleIds.length && allEligibleIds.length > 0}
						onToggleSelectAll={handleToggleSelectAll}
						hasPartners={allEligibleIds.length > 0}
						onExport={handleExport}
					/>

					<PartnerSelectionBanner
						selectedCount={selectedPartnerIds.length}
						onExportSelected={handleExport}
						onClearSelection={() => setSelectedPartnerIds([])}
					/>

					{filteredPartners.length === 0 ? (
						<Paper sx={{ p: 5, textAlign: 'center', border: 1, borderColor: 'divider', borderRadius: 2 }}>
							<Typography variant="h6" color="text.secondary" gutterBottom>
								No se encontraron clientes ni proveedores con los filtros actuales.
							</Typography>
							<Typography variant="body2" color="text.secondary">
								Prueba ajustando los criterios de búsqueda o el estado.
							</Typography>
						</Paper>
					) : (
						<Stack spacing={0}>
							{filteredPartners.map((partner: any) => (
								<PartnerGroupCard
									key={partner.id}
									partner={partner}
									isSelected={selectedPartnerIds.includes(partner.id)}
									onToggleSelect={handleTogglePartner}
									onOpen={setDrawerPartner}
									onAddFarm={handleOpenAddFarm}
									onViewDetails={handleViewDetails}
									onEdit={(p: Partner) => setEditTargetId(p.id)}
								/>
							))}
						</Stack>
					)}
				</>
			)}

			<PartnerDetailDrawer
				open={drawerPartner !== null}
				onClose={() => setDrawerPartner(null)}
				partnerId={drawerPartner?.id}
				initialPartner={drawerPartner}
				onEdit={(p) => setEditTargetId(p.id)}
				onEditRoles={setRolesTarget}
				onAddFarm={handleOpenAddFarm}
			/>

			{/* Dialog to Add Farm */}
			<AddFarmDialog
				open={isAddFarmDialogOpen}
				onClose={() => setIsAddFarmDialogOpen(false)}
				onAdd={handleAddFarm}
			/>

			<PartnerRolesDialog partner={rolesTarget} onClose={() => setRolesTarget(null)} />
			<EditPartnerDialog partner={editTarget} onClose={() => setEditTargetId(null)} />
		</Box>
	);
}

export default PartnersTable;

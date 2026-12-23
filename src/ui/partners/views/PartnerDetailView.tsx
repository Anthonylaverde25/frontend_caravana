import { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import ViewLayout from 'src/components/ViewLayout';
import { usePartner } from '@/features/partners/hooks/usePartners';
import { useCreateFarm } from '@/features/partners/hooks/useCreateFarm';
import { useFiscalDocuments } from '@/features/fiscal/hooks/useFiscalDocuments';
import { useEntryOrders } from '@/features/entry-orders/hooks/useEntryOrders';
import { useExitOrders } from '@/features/exit-orders/hooks/useExitOrders';
import PartnerHeaderActions from '../components/detail/PartnerHeaderActions';
import PartnerDetailTabs, { type PartnerDetailTab } from '../components/detail/PartnerDetailTabs';
import PartnerSummaryTab from '../components/detail/summary/PartnerSummaryTab';
import PartnerSection from '../components/detail/summary/PartnerSection';
import PartnerContactsSection from '../components/contacts/PartnerContactsSection';
import PartnerFarmsTab from '../components/detail/PartnerFarmsTab';
import PartnerDocumentsTab from '../components/detail/PartnerDocumentsTab';
import PartnerOrdersTab from '../components/detail/PartnerOrdersTab';
import EditPartnerDialog from '../components/EditPartnerDialog';
import PartnerRolesDialog from '../components/PartnerRolesDialog';
import AddFarmDialog from '../components/AddFarmDialog';
import { FarmFormValues } from '../components/PartnerSchema';
import { downloadPartnersCsv } from '../components/partnersCsv';
import { useBackUrl } from '@/hooks/useBackUrl';

const TABS: PartnerDetailTab[] = ['summary', 'contacts', 'farms', 'documents', 'orders'];

/**
 * `/partners/:partnerId`: dedicated partner sheet (mirrors HerdBatchView) with tabs for Summary,
 * Contacts, Origin Farms, Fiscal Documents and Livestock Orders.
 */
export default function PartnerDetailView() {
	const navigate = useNavigate();
	const { partnerId: rawPartnerId } = useParams();
	const { state } = useLocation();
	const backUrl = useBackUrl('/partners');
	const [searchParams, setSearchParams] = useSearchParams();
	const { enqueueSnackbar } = useSnackbar();
	const partnerId = Number(rawPartnerId) || undefined;

	const tabParam = searchParams.get('tab') as PartnerDetailTab | null;
	const tab: PartnerDetailTab = tabParam && TABS.includes(tabParam) ? tabParam : 'summary';

	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isRolesOpen, setIsRolesOpen] = useState(false);
	const [isAddFarmOpen, setIsAddFarmOpen] = useState(false);

	const { data: partner, isLoading, isError } = usePartner(partnerId);
	const { mutate: createFarm } = useCreateFarm();

	const isSupplier = partner?.isSupplier() ?? false;
	const isLivestockSupplier = partner?.hasRole('SUPPLIER_LIVESTOCK') ?? false;
	const isLivestockCustomer = partner?.hasRole('CUSTOMER_LIVESTOCK') ?? false;

	const { data: fiscalPage } = useFiscalDocuments(
		{ providerId: partnerId, status: 'REGISTERED', page: 1 },
		Boolean(partnerId && isSupplier)
	);
	const { data: allEntryOrders = [] } = useEntryOrders(Boolean(partnerId && isLivestockSupplier));
	const { data: allExitOrders = [] } = useExitOrders(Boolean(partnerId && isLivestockCustomer));

	const entryOrders = useMemo(
		() => allEntryOrders.filter((o) => o.provider.id === partnerId),
		[allEntryOrders, partnerId]
	);
	const exitOrders = useMemo(
		() => allExitOrders.filter((o) => o.buyer?.id === partnerId),
		[allExitOrders, partnerId]
	);

	const changeTab = (next: PartnerDetailTab) =>
		setSearchParams(
			(params) => {
				params.set('tab', next);
				return params;
			},
			{ replace: true, state }
		);

	const handleAddFarm = (farmData: FarmFormValues) => {
		if (!partner) return;
		createFarm(
			{ ...farmData, provider_id: partner.id },
			{
				onSuccess: () => enqueueSnackbar('Establecimiento añadido correctamente', { variant: 'success' }),
				onError: (error: any) =>
					enqueueSnackbar(error.response?.data?.message || 'Error al añadir el establecimiento', {
						variant: 'error'
					})
			}
		);
	};

	if (isLoading) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
				<CircularProgress />
			</Box>
		);
	}

	if (isError || !partner) {
		return (
			<Stack alignItems="center" spacing={2} sx={{ p: 8 }}>
				<Typography variant="h6">No se encontró el cliente o proveedor.</Typography>
				<Button variant="contained" onClick={() => navigate('/partners')}>
					Volver a Clientes y proveedores
				</Button>
			</Stack>
		);
	}

	const fiscalCount = fiscalPage?.summary?.totals.count ?? fiscalPage?.total ?? 0;
	const fiscalTotal = fiscalPage?.summary?.totals.total ?? null;
	const ordersCount = entryOrders.length + exitOrders.length;
	const showDocuments = isSupplier || fiscalCount > 0;
	const showOrders = isLivestockSupplier || isLivestockCustomer || ordersCount > 0;

	return (
		<ViewLayout
			title={partner.name}
			subtitle={partner.is_active ? partner.commercial_name || undefined : 'Inactivo'}
			className=""
			backUrl={backUrl}
			breadcrumbs={[
				{ title: 'Clientes y proveedores', url: '/partners' },
				{ title: partner.name, url: `/partners/${partner.id}` }
			]}
			actions={
				<PartnerHeaderActions
					isSupplier={isSupplier}
					onExport={() => downloadPartnersCsv([partner])}
					onEdit={() => setIsEditOpen(true)}
					onEditRoles={() => setIsRolesOpen(true)}
					onAddFarm={() => setIsAddFarmOpen(true)}
					onNewDocument={() => navigate(`/fiscal-documents/new?provider=${partner.id}`)}
				/>
			}
			subHeader={
				<PartnerDetailTabs
					value={tab}
					contactsCount={partner.contacts.length}
					farmsCount={partner.farms?.length ?? 0}
					documentsCount={showDocuments ? fiscalCount : null}
					ordersCount={showOrders ? ordersCount : null}
					showDocuments={showDocuments}
					showOrders={showOrders}
					onChange={changeTab}
				/>
			}
		>
			{tab === 'summary' && (
				<PartnerSummaryTab
					partner={partner}
					fiscalDocuments={fiscalPage?.data ?? []}
					fiscalCount={fiscalCount}
					fiscalTotal={fiscalTotal}
					entryOrders={entryOrders}
					exitOrders={exitOrders}
					onEdit={() => setIsEditOpen(true)}
					onEditRoles={() => setIsRolesOpen(true)}
					onAddFarm={() => setIsAddFarmOpen(true)}
					onShowContacts={() => changeTab('contacts')}
					onShowFarms={() => changeTab('farms')}
					onShowDocuments={() => changeTab('documents')}
					onShowOrders={() => changeTab('orders')}
				/>
			)}
			{tab === 'contacts' && (
				<PartnerSection title="Personas de contacto">
					<PartnerContactsSection partnerId={partner.id} contacts={partner.contacts} />
				</PartnerSection>
			)}
			{tab === 'farms' && (
				<PartnerFarmsTab farms={partner.farms ?? []} onAddFarm={() => setIsAddFarmOpen(true)} />
			)}
			{tab === 'documents' && <PartnerDocumentsTab partnerId={partner.id} />}
			{tab === 'orders' && (
				<PartnerOrdersTab
					isLivestockSupplier={isLivestockSupplier}
					isLivestockCustomer={isLivestockCustomer}
					entryOrders={entryOrders}
					exitOrders={exitOrders}
				/>
			)}

			<EditPartnerDialog partner={isEditOpen ? partner : null} onClose={() => setIsEditOpen(false)} />
			<PartnerRolesDialog
				partner={isRolesOpen ? { id: partner.id, name: partner.name, roles: partner.roles } : null}
				onClose={() => setIsRolesOpen(false)}
			/>
			<AddFarmDialog open={isAddFarmOpen} onClose={() => setIsAddFarmOpen(false)} onAdd={handleAddFarm} />
		</ViewLayout>
	);
}


import { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from 'src/components/ViewLayout';
import ListingTabsBar from '@/components/data-table/ListingTabsBar';
import { useCompany } from '@/contexts/CompanyContext';
import { useServiceOrders } from '@/features/gestation/hooks/useServiceOrders';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { isQueueOrder } from '../utils/servicesQueue';
import ServicesHubSubheader, { type ServicesHubTabKey } from '../components/services-hub/ServicesHubSubheader';
import ServicesHubQueueTab from '../components/services-hub/ServicesHubQueueTab';
import ServicesHubHistoryTab from '../components/services-hub/ServicesHubHistoryTab';
import CreateServiceOrderWizardDialog from '../components/service-orders/dialogs/create-order-v2/CreateServiceOrderWizardDialog';
import type { OrderSheetMode } from '../components/service-orders/dialogs/create-order-v2/types';

/** Earlier tab names of this view: gracefully map to the new layout. */
const LEGACY_TABS: Record<string, ServicesHubTabKey> = { tacto: 'conventional', orders: 'history', active: 'conventional' };

/**
 * Reproductive services: conventional natural mount, artificial insemination, and history.
 * Each open order shows its next step; once closed it moves by itself to "Historial" with its result.
 */
export default function ServicesHubView() {
	const navigate = useNavigate();
	const { tab: urlTab } = useParams<{ tab?: string }>();
	const [searchParams] = useSearchParams();
	const { activeCompanyId } = useCompany();
	// ?issue=1 opens the issue sheet (e.g. a batch asked for an LSER-01 sheet without a planned order).
	const [orderSheetMode, setOrderSheetMode] = useState<OrderSheetMode | null>(() => (searchParams.get('issue') ? 'issue' : null));

	// Shared TanStack Query data
	const { data: orders = [], isLoading: isLoadingOrders } = useServiceOrders();
	const { data: batches = [], isLoading: isLoadingBatches } = useBatches();
	const { data: caravans = [], isLoading: isLoadingCaravans } = useCaravans(activeCompanyId);

	const activeTab: ServicesHubTabKey = useMemo(() => {
		const requested = urlTab ?? searchParams.get('tab') ?? 'conventional';
		if (requested === 'conventional' || requested === 'insemination' || requested === 'history') return requested;
		return LEGACY_TABS[requested] ?? 'conventional';
	}, [urlTab, searchParams]);

	const handleTabChange = (nextTab: ServicesHubTabKey) => {
		// Preserve query params (e.g. batchId, orderId) when switching tabs
		const query = searchParams.toString();
		navigate(`/gestation/services/${nextTab}${query ? `?${query}` : ''}`);
	};

	const conventionalOrders = useMemo(() => orders.filter((o) => o.service_method !== 'AI'), [orders]);
	const inseminationOrders = useMemo(() => orders.filter((o) => o.service_method === 'AI'), [orders]);

	const conventionalCount = useMemo(() => conventionalOrders.filter(isQueueOrder).length, [conventionalOrders]);
	const inseminationCount = useMemo(() => inseminationOrders.filter(isQueueOrder).length, [inseminationOrders]);
	const historyCount = useMemo(() => orders.filter((o) => !isQueueOrder(o)).length, [orders]);

	const subtitle = useMemo(() => {
		if (activeTab === 'conventional') {
			return 'Órdenes de monta natural con toros. Cada orden abierta muestra su próximo paso.';
		}
		if (activeTab === 'insemination') {
			return 'Órdenes de inseminación artificial (IATF y repaso). Seguimiento de dosis, celo y preñez.';
		}
		return 'Órdenes cerradas o rechazadas, con el resultado del tacto final.';
	}, [activeTab]);

	const isLoading = isLoadingOrders || isLoadingBatches || isLoadingCaravans;

	if (isLoading) {
		return (
			<Box
				sx={{
					display: 'flex',
					justifyContent: 'center',
					alignItems: 'center',
					height: '100vh',
					gap: 2
				}}
			>
				<CircularProgress />
				<Typography variant="body1" color="text.secondary" sx={{ fontWeight: 600 }}>
					Cargando servicios y diagnósticos...
				</Typography>
			</Box>
		);
	}

	const tabs = (
		<ServicesHubSubheader
			activeTab={activeTab}
			onTabChange={handleTabChange}
			conventionalCount={conventionalCount}
			inseminationCount={inseminationCount}
			historyCount={historyCount}
		/>
	);

	return (
		<ViewLayout
			title="Servicios"
			subtitle={subtitle}
			subHeader={activeTab === 'history' ? tabs : <ListingTabsBar tabs={tabs} listLabel="Lista" />}
			actions={
				<Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: { xs: 1, sm: 1.5 } }}>
					<Button
						variant="contained"
						color="primary"
						startIcon={<FuseSvgIcon size={18}>heroicons-outline:plus</FuseSvgIcon>}
						onClick={() => setOrderSheetMode('issue')}
						sx={{ borderRadius: '6px', px: 2, minHeight: 36, fontWeight: 600 }}
					>
						Nueva Orden de Servicio
					</Button>
					<Button
						variant="outlined"
						color="primary"
						startIcon={<FuseSvgIcon size={18}>heroicons-outline:clipboard-document-check</FuseSvgIcon>}
						onClick={() => setOrderSheetMode('register')}
						sx={{ borderRadius: '6px', px: 2, minHeight: 36, fontWeight: 600 }}
					>
						Registrar orden
					</Button>
				</Box>
			}
		>
			{activeTab === 'conventional' ? (
				<ServicesHubQueueTab
					orders={conventionalOrders}
					batches={batches}
					caravans={caravans}
					onSwitchToHistory={() => handleTabChange('history')}
					serviceType="conventional"
				/>
			) : activeTab === 'insemination' ? (
				<ServicesHubQueueTab
					orders={inseminationOrders}
					batches={batches}
					caravans={caravans}
					onSwitchToHistory={() => handleTabChange('history')}
					serviceType="insemination"
				/>
			) : (
				<ServicesHubHistoryTab
					orders={orders}
					batches={batches}
					caravans={caravans}
					isLoading={isLoadingOrders}
				/>
			)}

			<CreateServiceOrderWizardDialog
				open={orderSheetMode !== null}
				mode={orderSheetMode ?? 'issue'}
				onClose={() => setOrderSheetMode(null)}
				initialBatchId={searchParams.get('issue') && searchParams.get('batchId') ? Number(searchParams.get('batchId')) : null}
			/>
		</ViewLayout>
	);
}

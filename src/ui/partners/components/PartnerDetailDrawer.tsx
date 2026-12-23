import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Box, CircularProgress, Drawer, Typography } from '@mui/material';
import { Partner } from '@/core/partners/domain/entities/Partner';
import { usePartner } from '@/features/partners/hooks/usePartners';
import { useFiscalDocuments } from '@/features/fiscal/hooks/useFiscalDocuments';
import { useEntryOrders } from '@/features/entry-orders/hooks/useEntryOrders';
import { useExitOrders } from '@/features/exit-orders/hooks/useExitOrders';
import PartnerDrawerHeader, { type PartnerDrawerTab } from './detail-drawer/PartnerDrawerHeader';
import PartnerDrawerSummaryTab from './detail-drawer/PartnerDrawerSummaryTab';
import PartnerDrawerContactsTab from './detail-drawer/PartnerDrawerContactsTab';
import PartnerDrawerFarmsTab from './detail-drawer/PartnerDrawerFarmsTab';
import PartnerDrawerActivityTab from './detail-drawer/PartnerDrawerActivityTab';
import { useOriginState } from '@/hooks/useBackUrl';

interface PartnerDetailDrawerProps {
	open: boolean;
	onClose: () => void;
	partnerId?: number | null;
	initialPartner?: Partner | null;
	onEdit?: (partner: Partner) => void;
	onEditRoles?: (partner: Partner) => void;
	onAddFarm?: (partnerId: number) => void;
}

/**
 * Partner detail drawer in tabs (summary, contacts, farms, activity), matching CaravanDetailDrawer.
 */
export function PartnerDetailDrawer({
	open,
	onClose,
	partnerId,
	initialPartner,
	onEdit,
	onEditRoles,
	onAddFarm
}: PartnerDetailDrawerProps) {
	const navigate = useNavigate();
	const origin = useOriginState();
	const [tab, setTab] = useState<PartnerDrawerTab>('summary');
	const { data: fetchedPartner, isLoading } = usePartner(open ? partnerId : null);
	const partner = fetchedPartner ?? (initialPartner?.id === partnerId ? initialPartner : null);

	const isSupplier = partner?.isSupplier() ?? false;
	const isLivestockSupplier = partner?.hasRole('SUPPLIER_LIVESTOCK') ?? false;
	const isLivestockCustomer = partner?.hasRole('CUSTOMER_LIVESTOCK') ?? false;

	const { data: fiscalPage, isLoading: loadingFiscal } = useFiscalDocuments(
		{ providerId: partnerId ?? undefined, status: 'REGISTERED', page: 1 },
		Boolean(open && partnerId && isSupplier)
	);
	const { data: allEntryOrders = [], isLoading: loadingEntries } = useEntryOrders(
		Boolean(open && partnerId && isLivestockSupplier)
	);
	const { data: allExitOrders = [], isLoading: loadingExits } = useExitOrders(
		Boolean(open && partnerId && isLivestockCustomer)
	);

	const entryOrders = useMemo(
		() => allEntryOrders.filter((o) => o.provider.id === partnerId),
		[allEntryOrders, partnerId]
	);
	const exitOrders = useMemo(
		() => allExitOrders.filter((o) => o.buyer?.id === partnerId),
		[allExitOrders, partnerId]
	);

	useEffect(() => {
		setTab('summary');
	}, [partnerId]);

	const openRoute = (path: string) => {
		onClose();
		navigate(path, { state: origin });
	};

	const fiscalCount = fiscalPage?.summary?.totals.count ?? fiscalPage?.total ?? 0;
	const fiscalTotal = fiscalPage?.summary?.totals.total ?? null;
	const ordersCount = entryOrders.length + exitOrders.length;

	return (
		<Drawer
			anchor="right"
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: {
					width: { xs: '100%', sm: 480 },
					borderRadius: 0,
					border: 'none',
					boxShadow: (theme) => theme.shadows[10],
					bgcolor: 'background.paper'
				}
			}}
		>
			<Box
				role="dialog"
				aria-label={`Ficha de ${partner?.name ?? initialPartner?.name ?? 'cliente o proveedor'}`}
				sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}
			>
				<PartnerDrawerHeader
					partner={partner}
					fallbackName={initialPartner?.name}
					tab={tab}
					onTabChange={setTab}
					onClose={onClose}
					onOpenDetail={() => partner && openRoute(`/partners/${partner.id}`)}
					onEdit={partner && onEdit ? () => onEdit(partner) : undefined}
					onEditRoles={partner && onEditRoles ? () => onEditRoles(partner) : undefined}
					onAddFarm={partner && onAddFarm ? () => onAddFarm(partner.id) : undefined}
				/>

				<Box sx={{ p: 2.5, flexGrow: 1, overflowY: 'auto' }}>
					{isLoading && !partner ? (
						<Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 10, gap: 2 }}>
							<CircularProgress size={36} />
							<Typography variant="body2" color="text.secondary">
								Cargando la ficha del cliente o proveedor...
							</Typography>
						</Box>
					) : !partner ? (
						<Typography variant="body2" color="text.secondary" sx={{ py: 6, textAlign: 'center' }}>
							No se encontró información para este registro.
						</Typography>
					) : tab === 'summary' ? (
						<PartnerDrawerSummaryTab
							partner={partner}
							fiscalCount={fiscalCount}
							fiscalTotal={fiscalTotal}
							ordersCount={ordersCount}
							onSwitchTab={setTab}
						/>
					) : tab === 'contacts' ? (
						<PartnerDrawerContactsTab
							contacts={partner.contacts}
							onManageContacts={() =>
								onEdit ? onEdit(partner) : openRoute(`/partners/${partner.id}?tab=contacts`)
							}
						/>
					) : tab === 'farms' ? (
						<PartnerDrawerFarmsTab
							farms={partner.farms ?? []}
							onAddFarm={onAddFarm ? () => onAddFarm(partner.id) : undefined}
						/>
					) : (
						<PartnerDrawerActivityTab
							loading={loadingFiscal || loadingEntries || loadingExits}
							fiscalDocuments={fiscalPage?.data ?? []}
							entryOrders={entryOrders}
							exitOrders={exitOrders}
							onOpenDocument={(id) => openRoute(`/fiscal-documents/${id}`)}
							onOpenEntryOrder={(id) => openRoute(`/entry-orders?orderId=${id}`)}
							onOpenExitOrder={(id) => openRoute(`/exit-orders?orderId=${id}`)}
							onOpenFullDetail={() => openRoute(`/partners/${partner.id}`)}
						/>
					)}
				</Box>
			</Box>
		</Drawer>
	);
}

export default PartnerDetailDrawer;


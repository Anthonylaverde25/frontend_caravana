import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { Box, Button, CircularProgress, Stack } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useListingLayout } from '@/components/data-table/useListingLayout';
import ViewLayout from 'src/components/ViewLayout';
import { useBirthHistory } from '@/features/gestation/hooks/useBirthHistory';
import { useWeaningOrders } from '@/features/weaning-orders/hooks/useWeaningOrders';
import { useWeaningOrder } from '@/features/weaning-orders/hooks/useWeaningOrder';
import { usePendingPaternities } from '@/features/paternity/hooks/usePendingPaternities';
import WeaningOrdersPanel from '@/ui/weaning-orders/components/WeaningOrdersPanel';
import DeviationsPanel from '@/ui/weaning-orders/components/deviations/DeviationsPanel';
import { groupDeviations } from '@/ui/weaning-orders/components/deviations/deviationRows';
import { useWeaningDeviations } from '@/features/weaning-orders/hooks/useWeaningDeviations';
import { useBatches } from '@/features/batches/hooks/useBatches';
import WeaningOrderDetailDrawer from '@/ui/weaning-orders/components/WeaningOrderDetailDrawer';
import WeaningOrderStartDialog from '@/ui/weaning-orders/components/start/WeaningOrderStartDialog';
import { startFromOrder, type WeaningFormMode, type WeaningOrderStart } from '@/ui/weaning-orders/hooks/useWeaningOrderForm';
import BirthsKpiStrip from '../components/births/BirthsKpiStrip';
import AtFootPanel from '../components/births/AtFootPanel';
import CalvesHubSubheader from '../components/births/CalvesHubSubheader';
import { batchKeyOf } from '../components/births/useAtFootGroups';
import PaternityPanel from '../components/paternity/PaternityPanel';
import { usePaternityState } from '../components/paternity/usePaternityState';
import { usePaternitySubmit } from '../components/paternity/usePaternitySubmit';
import WeaningBatchesPanel from '../components/weaning-batches/WeaningBatchesPanel';
import PendingWeighingsTab from '@/ui/milestone-weighings/components/PendingWeighingsTab';
import { usePendingMilestoneWeighings } from '@/features/milestone-weighings/hooks/useMilestoneWeighings';

export type CalvesHubTab = 'at-foot' | 'paternity' | 'orders' | 'batches' | 'deviations' | 'weighings';

const LEGACY_TABS: Record<string, CalvesHubTab> = {
	'weaning-batches': 'batches'
};

const TAB_PATHS: Record<CalvesHubTab, string> = {
	'at-foot': '/gestation/births',
	paternity: '/gestation/births?tab=paternity',
	orders: '/gestation/births?tab=orders',
	batches: '/gestation/births?tab=batches',
	deviations: '/gestation/births?tab=deviations',
	weighings: '/gestation/births?tab=weighings'
};

const TAB_TITLES: Record<CalvesHubTab, string | null> = {
	'at-foot': null,
	paternity: 'Paternidad pendiente',
	orders: 'Órdenes de destete',
	batches: 'Lotes de destete',
	deviations: 'Desvíos',
	weighings: 'Por pesar'
};

interface CalvesHubViewProps {
	tab: CalvesHubTab;
	/** `/weaning-orders/new` and `/register`: the full-screen dialog that starts one, over the hub. */
	starting?: WeaningFormMode;
}


/**
 * "Crías al pie y destete": the calves still nursing, pending paternity verification, and weaning orders.
 */
export default function CalvesHubView({ tab: tabProp, starting }: CalvesHubViewProps) {
	const navigate = useNavigate();
	const location = useLocation();
	const [searchParams, setSearchParams] = useSearchParams();
	const { data: births = [], isLoading } = useBirthHistory();
	const { data: orders = [] } = useWeaningOrders();
	const { data: pendingCalves = [], isLoading: isLoadingPaternity } = usePendingPaternities();
	const { data: dbBatches = [] } = useBatches(undefined, undefined, 'own');
	const paternityState = usePaternityState();
	const paternitySubmit = usePaternitySubmit(paternityState);

	const [layout] = useListingLayout();
	const [batchKey, setBatchKey] = useState<string | 'all'>('all');
	const [isStarting, setIsStarting] = useState(Boolean(starting));
	const [isCreateBatchOpen, setIsCreateBatchOpen] = useState(false);
	// "Registrar destetadas" / "Ejecutar orden": the order is read, then its registration opens.
	const [weaning, setWeaning] = useState<{ orderId: number; calfIds: number[] | null } | null>(null);
	const { data: weaningOrder } = useWeaningOrder(weaning?.orderId ?? null);

	useEffect(() => {
		if (starting) setIsStarting(true);
	}, [starting]);

	const tabParam = searchParams.get('tab');
	const resolvedParam = tabParam ? (LEGACY_TABS[tabParam] ?? tabParam) : null;
	const routeTab: CalvesHubTab =
		resolvedParam === 'paternity' ||
		resolvedParam === 'orders' ||
		resolvedParam === 'batches' ||
		resolvedParam === 'deviations' ||
		resolvedParam === 'weighings'
			? resolvedParam
			: tabProp;
	const orderCode = searchParams.get('orderCode');
	const { data: deviations = [] } = useWeaningDeviations();
	const { data: pendingWeighings } = usePendingMilestoneWeighings();
	const pendingDeviations = useMemo(() => groupDeviations(deviations).flatMap((g) => g.rows).filter((r) => !r.reviewed).length, [deviations]);
	const weaningBatchesCount = useMemo(() => dbBatches.filter((b) => b.isWeaning()).length, [dbBatches]);
	const startState = location.state as WeaningOrderStart | null;
	// Under a start dialog, the tab it was opened from.
	const tab: CalvesHubTab = starting && startState?.returnTo === TAB_PATHS['at-foot'] ? 'at-foot' : routeTab;

	// Only the tabs drawn from the births history wait for it.
	const isLoadingBirths = isLoading && (tab === 'at-foot' || tab === 'orders');
	const atFoot = useMemo(() => births.filter((record) => record.is_nursing), [births]);
	// The KPIs follow the batch filter, not the search
	const inBatch = useMemo(() => (batchKey === 'all' ? atFoot : atFoot.filter((r) => batchKeyOf(r) === batchKey)), [atFoot, batchKey]);
	const openOrders = orders.filter((order) => order.is_open).length;

	const openedId = Number(searchParams.get('orderId')) || null;

	const setOpened = (id: number | null) => {
		const next = new URLSearchParams(searchParams);

		if (id == null) next.delete('orderId');
		else next.set('orderId', String(id));

		setSearchParams(next, { replace: true });
	};

	useEffect(() => {
		if (!weaning || weaningOrder?.id !== weaning.orderId) return;

		const pending = weaningOrder.animals.filter((a) => a.status === 'PENDING').map((a) => a.caravan_id);
		setWeaning(null);
		navigate('/weaning-orders/register', { state: startFromOrder(weaningOrder, weaning.calfIds ?? pending, TAB_PATHS[tab]) });
	}, [weaning, weaningOrder]);

	const start = (target: WeaningFormMode | 'new', calfIds: number[] = []) =>
		navigate(`/weaning-orders/${target === 'order' ? 'new' : target}`, { state: { calfIds, returnTo: TAB_PATHS[tab] } });

	const subtitle = useMemo(() => {
		if (tab === 'paternity') {
			return 'Crías nacidas de un servicio con más de un toro, o sin padre confirmado: elegí el padre entre los toros que estuvieron con la madre y cómo se identificó.';
		}
		if (tab === 'orders') {
			return 'Órdenes de destete planificadas y en ejecución. Seguimiento por lote y verificación en manga.';
		}
		if (tab === 'batches') {
			return 'Lotes de terneros destetados. Supervisión zootécnica, pesaje de desmadre y acostumbramiento.';
		}
		if (tab === 'weighings') {
			return 'Crías que nacieron o se destetaron sin pesar: cada una con su etapa y hasta cuándo su peso cuenta como peso al nacer o de destete.';
		}
		if (tab === 'deviations') {
			return 'Diferencias registradas entre lo planificado en la orden y los terneros efectivamente destetados.';
		}
		return 'Todo lo que sigue lactando y las órdenes que ya lo tienen tomado. Desde acá se ordena el destete o se registra el que ya pasó.';
	}, [tab]);

	return (
		<ViewLayout
			breadcrumbs={[
				{ title: 'Seguimiento', url: '/gestation' },
				{ title: 'Crías al pie y destete', url: TAB_PATHS['at-foot'] },
				...(TAB_TITLES[tab] ? [{ title: TAB_TITLES[tab] as string, url: TAB_PATHS[tab] }] : [])
			]}
			title="Crías al pie y destete"
			subtitle={subtitle}
			subHeader={
				<CalvesHubSubheader
					activeTab={tab}
					onTabChange={(next) => navigate(TAB_PATHS[next])}
					atFootCount={atFoot.length}
					paternityCount={pendingCalves.length}
					openOrdersCount={openOrders}
					weaningBatchesCount={weaningBatchesCount}
					pendingDeviationsCount={pendingDeviations}
					pendingWeighingsCount={pendingWeighings?.calves.length ?? 0}
				/>
			}
			actions={
				tab === 'paternity' ? (
					<Button
						variant="contained"
						disabled={paternitySubmit.isSaving}
						onClick={paternitySubmit.submit}
						startIcon={
							paternitySubmit.isSaving ? (
								<CircularProgress size={16} color="inherit" />
							) : (
								<FuseSvgIcon size={18}>heroicons-outline:check</FuseSvgIcon>
							)
						}
						sx={{ px: 3.5, fontWeight: 600, borderRadius: '6px', textTransform: 'none', boxShadow: 'none' }}
					>
						Confirmar {paternityState.chosenCount} paternidad(es)
					</Button>
				) : tab === 'batches' ? (
					<Stack direction="row" spacing={1}>
						<Button
							variant="outlined"
							onClick={() => navigate('/work-templates/DEST-01')}
							startIcon={<FuseSvgIcon size={18}>heroicons-outline:printer</FuseSvgIcon>}
							sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', px: 2 }}
						>
							Planilla DEST-01 en blanco
						</Button>
						<Button
							variant="contained"
							disableElevation
							onClick={() => setIsCreateBatchOpen(true)}
							startIcon={<FuseSvgIcon size={18}>heroicons-outline:plus</FuseSvgIcon>}
							sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', px: 2.5 }}
						>
							Nuevo Lote de Destete
						</Button>
					</Stack>
				) : (
					<Stack direction="row" spacing={1}>
						<Button
							variant="outlined"
							onClick={() => start('register')}
							startIcon={<FuseSvgIcon size={18}>heroicons-outline:clipboard-document-check</FuseSvgIcon>}
							sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', px: 2 }}
						>
							Registrar destete
						</Button>
						<Button
							variant="contained"
							disableElevation
							onClick={() => start('new')}
							startIcon={<FuseSvgIcon size={18}>heroicons-outline:plus</FuseSvgIcon>}
							sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', px: 2.5 }}
						>
							Nueva orden de destete
						</Button>
					</Stack>
				)
			}
		>
			<Stack spacing={2.5}>
				{isLoadingBirths ? (
					<Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
						<CircularProgress size={32} />
					</Box>
				) : (
					<>
						{/* The table of calves at foot brings its own figures. */}
						{(tab === 'orders' || (tab === 'at-foot' && (layout === 'list' || atFoot.length === 0))) && (
							<BirthsKpiStrip records={tab === 'at-foot' ? inBatch : atFoot} />
						)}

						{tab === 'paternity' ? (
							<PaternityPanel
								state={paternityState}
								calves={pendingCalves}
								isLoading={isLoadingPaternity}
							/>
						) : tab === 'batches' ? (
							<WeaningBatchesPanel
								isCreateOpen={isCreateBatchOpen}
								onOpenCreate={() => setIsCreateBatchOpen(true)}
								onCloseCreate={() => setIsCreateBatchOpen(false)}
							/>
						) : tab === 'weighings' ? (
							<PendingWeighingsTab />
						) : tab === 'deviations' ? (
							<DeviationsPanel
								orderCode={orderCode}
								onClearOrder={() => {
									const next = new URLSearchParams(searchParams);
									next.delete('orderCode');
									setSearchParams(next, { replace: true });
								}}
								onOpenOrder={setOpened}
							/>
						) : tab === 'at-foot' ? (
							<AtFootPanel
								atFoot={atFoot}
								orders={orders}
								batchKey={batchKey}
								onBatchChange={setBatchKey}
								onWean={(target, calfIds) => start(target === 'new' ? 'new' : 'register', calfIds)}
								onOpenOrder={setOpened}
								onRegisterWeaned={(orderId, calfIds) => setWeaning({ orderId, calfIds })}
								onExecute={(orderId) => setWeaning({ orderId, calfIds: null })}
							/>
						) : (
							<WeaningOrdersPanel onOpen={(order) => setOpened(order.id)} />
						)}
					</>
				)}
			</Stack>

			<WeaningOrderDetailDrawer orderId={openedId} onClose={() => setOpened(null)} />
			<WeaningOrderStartDialog
				open={Boolean(starting) && isStarting}
				mode={starting ?? 'order'}
				initial={startState}
				onClose={() => setIsStarting(false)}
				onExited={() => navigate(startState?.returnTo ?? TAB_PATHS[tab])}
			/>
		</ViewLayout>
	);
}

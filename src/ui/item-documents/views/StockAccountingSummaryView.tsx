import { useState } from 'react';
import { Box, Button, ButtonBase, CircularProgress, Stack } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useNavigate, useSearchParams } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from 'src/components/ViewLayout';
import { useStockAccountingSummary } from '@/features/stock/hooks/useItemDocuments';
import { useWarehouses } from '@/features/stock/hooks/useWarehouses';
import AccountingFilterBar, { getPresetRange } from '../components/accounting/AccountingFilterBar';
import AccountingEquationStrip from '../components/accounting/AccountingEquationStrip';
import AccountingHealthStrip, { countHealthAlerts } from '../components/accounting/AccountingHealthStrip';
import AccountingReconciliationGrid from '../components/accounting/AccountingReconciliationGrid';
import AccountingCategoriesGrid from '../components/accounting/AccountingCategoriesGrid';
import AccountingItemsGrid from '../components/accounting/AccountingItemsGrid';
import AccountingAnnexesSection from '../components/accounting/AccountingAnnexesSection';
import { exportAccountingCsv } from '../components/accounting/exportAccountingCsv';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
type AccountingTab = 'summary' | 'items' | 'alerts';

function parseTab(raw: string | null): AccountingTab {
	if (raw === 'items' || raw === 'alerts') return raw;
	return 'summary';
}

interface StockAccountingSummaryViewProps {
	/** When rendered inside the Dashboard tab, uses local state and renders as a framed sheet without ViewLayout chrome. */
	embedded?: boolean;
}

/** `/item-documents/accounting-summary` (and embedded Dashboard tab): read-only accounting reconciliation of stocked supplies. */
export default function StockAccountingSummaryView({ embedded = false }: StockAccountingSummaryViewProps) {
	const theme = useTheme();
	const navigate = useNavigate();
	const hairline = `1px solid ${theme.palette.divider}`;
	const [searchParams, setSearchParams] = useSearchParams();
	const defaults = getPresetRange('THIS_MONTH');

	const [localState, setLocalState] = useState<{
		from: string;
		to: string;
		warehouseId: number | 'COMPANY';
		tab: AccountingTab;
	}>({ from: defaults.from, to: defaults.to, warehouseId: 'COMPANY', tab: 'summary' });

	const rawFrom = searchParams.get('from');
	const rawTo = searchParams.get('to');
	const rawWh = searchParams.get('warehouse_id');

	const from = embedded ? localState.from : rawFrom && DATE_RE.test(rawFrom) ? rawFrom : defaults.from;
	const to = embedded ? localState.to : rawTo && DATE_RE.test(rawTo) ? rawTo : defaults.to;
	const warehouseId: number | 'COMPANY' = embedded
		? localState.warehouseId
		: rawWh && /^\d+$/.test(rawWh) && Number(rawWh) > 0
			? Number(rawWh)
			: 'COMPANY';
	const tab: AccountingTab = embedded ? localState.tab : parseTab(searchParams.get('tab'));

	const { data: warehouses = [] } = useWarehouses();
	const { data: summary, isLoading } = useStockAccountingSummary({
		from,
		to,
		warehouseId: warehouseId === 'COMPANY' ? undefined : warehouseId
	});

	const updateState = (patch: { from?: string; to?: string; warehouseId?: number | 'COMPANY'; tab?: AccountingTab }) => {
		if (embedded) {
			setLocalState((prev) => ({ ...prev, ...patch }));
			return;
		}
		const next = new URLSearchParams(searchParams);
		if (patch.from !== undefined) next.set('from', patch.from);
		if (patch.to !== undefined) next.set('to', patch.to);
		if (patch.warehouseId !== undefined) {
			if (patch.warehouseId === 'COMPANY') next.delete('warehouse_id');
			else next.set('warehouse_id', String(patch.warehouseId));
		}
		if (patch.tab !== undefined) {
			if (patch.tab === 'summary') next.delete('tab');
			else next.set('tab', patch.tab);
		}
		setSearchParams(next, { replace: true });
	};

	const alertsCount = summary ? countHealthAlerts(summary.health) : 0;
	const tabs: { value: AccountingTab; label: string; count?: number; highlightWarn?: boolean }[] = [
		{ value: 'summary', label: 'Resumen' },
		{ value: 'items', label: 'Por artículo', count: summary?.items.length },
		{ value: 'alerts', label: 'Pendientes y anexos', count: alertsCount > 0 ? alertsCount : undefined, highlightWarn: alertsCount > 0 }
	];

	const tabsNav = (
		<Box component="nav" aria-label="Secciones del resumen contable" sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 3 }}>
			{tabs.map((t) => {
				const active = t.value === tab;
				return (
					<ButtonBase
						key={t.value}
						onClick={() => updateState({ tab: t.value })}
						aria-current={active ? 'page' : undefined}
						sx={{
							py: 1.25,
							fontSize: 'support',
							fontWeight: active ? 600 : 400,
							color: active ? 'text.primary' : 'text.secondary',
							borderBottom: 2,
							borderColor: active ? 'text.primary' : 'transparent',
							'&:hover': { color: 'text.primary' }
						}}
					>
						{t.label}
						{t.count !== undefined && (
							<Box component="span" sx={{ ml: 0.75, fontWeight: 600, color: t.highlightWarn ? 'warning.dark' : 'text.primary' }}>
								{t.count}
							</Box>
						)}
					</ButtonBase>
				);
			})}
		</Box>
	);

	const exportButton = (
		<Button
			variant="contained"
			size={embedded ? 'small' : 'medium'}
			disabled={!summary}
			onClick={() => summary && exportAccountingCsv(summary)}
			startIcon={<FuseSvgIcon size={embedded ? 16 : 18}>heroicons-outline:arrow-down-tray</FuseSvgIcon>}
			sx={{
				bgcolor: 'primary.main',
				borderRadius: '6px',
				px: embedded ? 1.75 : 2.5,
				fontWeight: 600,
				fontSize: embedded ? 'support' : undefined,
				textTransform: 'none',
				boxShadow: 'none',
				'&:hover': { bgcolor: 'primary.dark' }
			}}
		>
			Exportar CSV
		</Button>
	);

	const sheetBody = (
		<Box component={embedded ? 'section' : 'main'} sx={{ flex: 1, display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
			{embedded && (
				<Stack
					direction="row"
					alignItems="center"
					justifyContent="space-between"
					flexWrap="wrap"
					gap={1.5}
					sx={{ px: { xs: 2, md: 3 }, borderBottom: hairline }}
				>
					{tabsNav}
					<Stack direction="row" spacing={1} alignItems="center" sx={{ py: 0.75 }}>
						<Button
							size="small"
							variant="text"
							onClick={() => navigate('/item-documents')}
							endIcon={<FuseSvgIcon size={14}>heroicons-outline:arrow-top-right-on-square</FuseSvgIcon>}
							sx={{ fontSize: 'support', fontWeight: 600, textTransform: 'none', color: 'text.secondary' }}
						>
							Movimientos
						</Button>
						{exportButton}
					</Stack>
				</Stack>
			)}

			<Box sx={{ px: { xs: 2, md: 3 }, py: 1.75, borderBottom: hairline }}>
				<AccountingFilterBar
					from={from}
					to={to}
					warehouseId={warehouseId}
					warehouses={warehouses}
					onRangeChange={(nextFrom, nextTo) => updateState({ from: nextFrom, to: nextTo })}
					onWarehouseChange={(nextWh) => updateState({ warehouseId: nextWh })}
				/>
			</Box>

			{isLoading && !summary ? (
				<Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
					<CircularProgress />
				</Box>
			) : summary ? (
				tab === 'summary' ? (
					<Box sx={{ flex: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'stretch', bgcolor: 'background.paper' }}>
						<AccountingHealthStrip
							summary={summary}
							onOpenAlerts={() => updateState({ tab: 'alerts' })}
							onOpenItems={() => updateState({ tab: 'items' })}
						/>

						<Box sx={{ flex: '999 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
							<AccountingEquationStrip reconciliation={summary.reconciliation} />

							<Box sx={{ flex: 1, borderTop: hairline, containerType: 'inline-size' }}>
								<Box
									sx={{
										display: 'grid',
										gridTemplateColumns: 'minmax(0, 1fr)',
										height: '100%',
										'& > *:nth-of-type(2)': { borderTop: hairline },
										'@container (min-width: 800px)': {
											gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 1fr)',
											alignItems: 'stretch',
											'& > *:nth-of-type(2)': { borderTop: 'none', borderLeft: hairline }
										}
									}}
								>
									<AccountingReconciliationGrid reconciliation={summary.reconciliation} />
									<AccountingCategoriesGrid rows={summary.consumptionsByCategory} />
								</Box>
							</Box>
						</Box>
					</Box>
				) : (
					<Box sx={{ px: { xs: 2, md: 3 }, py: 2.5 }}>
						{tab === 'items' && <AccountingItemsGrid items={summary.items} />}
						{tab === 'alerts' && <AccountingAnnexesSection summary={summary} />}
					</Box>
				)
			) : null}
		</Box>
	);

	if (embedded) {
		return <Box sx={{ border: hairline, borderRadius: '8px', overflow: 'hidden', bgcolor: 'background.paper' }}>{sheetBody}</Box>;
	}

	return (
		<ViewLayout
			className="p-0"
			title="Resumen contable de stock"
			subtitle={summary?.period.valuationBasis ?? 'Valores expresados netos de IVA recuperable (Costo Promedio Ponderado por depósito).'}
			backUrl="/item-documents"
			showBackButton
			backTitle="Movimientos de stock"
			breadcrumbs={[
				{ title: 'Movimientos de stock', url: '/item-documents' },
				{ title: 'Resumen contable', url: '/item-documents/accounting-summary' }
			]}
			actions={exportButton}
			subHeader={tabsNav}
		>
			{sheetBody}
		</ViewLayout>
	);
}

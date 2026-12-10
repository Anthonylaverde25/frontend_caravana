import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { Button, Pagination, Stack } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from 'src/components/ViewLayout';
import { useItemDocuments } from '@/features/stock/hooks/useItemDocuments';
import { useWarehouses } from '@/features/stock/hooks/useWarehouses';
import { ITEM_DOCUMENT_TYPES, StockDirection } from '@/core/stock/domain/entities/ItemDocument';
import ItemDocumentsFilterBar, { DirectionFilter, TypeFilter, WarehouseFilter } from '../components/list/ItemDocumentsFilterBar';
import ItemDocumentsGrid from '../components/list/ItemDocumentsGrid';
import ConsumptionDialog from '@/ui/stock/components/consumption/ConsumptionDialog';
import TransferDialog from '@/ui/stock/components/transfer/TransferDialog';

const TEXT_BUTTON = { fontWeight: 600, color: 'primary.main', textTransform: 'none' } as const;
const VALID_TYPES = new Set<string>(ITEM_DOCUMENT_TYPES.map((t) => t.value));

function parseDirection(raw: string | null): DirectionFilter {
	if (raw === '1') return 1;
	if (raw === '-1') return -1;
	if (raw === '0') return 0;
	return 'ALL';
}

function parseType(raw: string | null): TypeFilter {
	return raw && VALID_TYPES.has(raw) ? (raw as TypeFilter) : 'ALL';
}

function parseWarehouse(raw: string | null): WarehouseFilter {
	return raw && /^\d+$/.test(raw) && Number(raw) > 0 ? Number(raw) : 'ALL';
}

function parsePage(raw: string | null): number {
	return raw && /^\d+$/.test(raw) && Number(raw) > 0 ? Number(raw) : 1;
}

/** `/item-documents`: every stock operation of the company, in load order (D4). */
export default function ItemDocumentsView() {
	const navigate = useNavigate();
	const location = useLocation();
	const [searchParams, setSearchParams] = useSearchParams();
	const [consuming, setConsuming] = useState(false);
	const [transferring, setTransferring] = useState(false);

	const direction = parseDirection(searchParams.get('direction'));
	const warehouseId = parseWarehouse(searchParams.get('warehouse_id'));
	const type = parseType(searchParams.get('type'));
	const from = searchParams.get('from') ?? '';
	const to = searchParams.get('to') ?? '';
	const page = parsePage(searchParams.get('page'));

	const { data: warehouses = [] } = useWarehouses();
	const { data, isLoading } = useItemDocuments({
		direction: direction === 'ALL' ? undefined : (direction as StockDirection),
		warehouseId: warehouseId === 'ALL' ? undefined : warehouseId,
		type: type === 'ALL' ? undefined : type,
		from: from || undefined,
		to: to || undefined,
		page
	});
	const pages = data ? Math.max(1, Math.ceil(data.total / data.perPage)) : 1;

	const updateParam = (key: string, value: string | null, resetPage = true) => {
		const next = new URLSearchParams(searchParams);
		if (value === null || value === '') next.delete(key);
		else next.set(key, value);
		if (resetPage) next.delete('page');
		setSearchParams(next, { replace: true });
	};

	return (
		<ViewLayout
			title="Movimientos de stock"
			subtitle="Ingresos por compra, remitos, stock inicial, semen, consumos, conteos, transferencias, devoluciones y anulaciones."
			actions={
				<Stack direction="row" spacing={1.5}>
					<Button variant="text" onClick={() => navigate('/item-documents/accounting-summary')}
						startIcon={<FuseSvgIcon size={20}>heroicons-outline:document-chart-bar</FuseSvgIcon>} sx={TEXT_BUTTON}>
						Resumen contable
					</Button>
					<Button variant="text" onClick={() => navigate('/item-documents/new/initial-stock')}
						startIcon={<FuseSvgIcon size={20}>heroicons-outline:archive-box-arrow-down</FuseSvgIcon>} sx={TEXT_BUTTON}>
						Stock inicial
					</Button>
					<Button variant="text" onClick={() => setTransferring(true)}
						startIcon={<FuseSvgIcon size={20}>heroicons-outline:arrows-right-left</FuseSvgIcon>} sx={TEXT_BUTTON}>
						Transferir
					</Button>
					<Button variant="contained" onClick={() => setConsuming(true)} startIcon={<FuseSvgIcon size={20}>heroicons-outline:beaker</FuseSvgIcon>}
						sx={{ bgcolor: 'primary.main', borderRadius: '6px', px: 3, fontWeight: 700, textTransform: 'none', boxShadow: 'none', '&:hover': { bgcolor: 'primary.dark' } }}>
						Registrar consumo
					</Button>
				</Stack>
			}
		>
			<Stack spacing={2} component="main">
				<ItemDocumentsFilterBar
					direction={direction}
					warehouseId={warehouseId}
					type={type}
					from={from}
					to={to}
					warehouses={warehouses}
					onDirectionChange={(v) => updateParam('direction', v === 'ALL' ? null : String(v))}
					onWarehouseChange={(v) => updateParam('warehouse_id', v === 'ALL' ? null : String(v))}
					onTypeChange={(v) => updateParam('type', v === 'ALL' ? null : v)}
					onDateChange={(field, value) => updateParam(field, value || null)}
				/>
				<ItemDocumentsGrid
					documents={data?.data ?? []}
					loading={isLoading}
					emptyMessage="No hay movimientos con estos filtros."
					onOpen={(d) => navigate(`/item-documents/${d.id}`, { state: { from: `${location.pathname}${location.search}` } })}
				/>
				{pages > 1 && (
					<Pagination
						count={pages}
						page={page}
						onChange={(_, p) => updateParam('page', p > 1 ? String(p) : null, false)}
						sx={{ alignSelf: 'center' }}
					/>
				)}
			</Stack>
			{consuming && <ConsumptionDialog open onClose={() => setConsuming(false)} />}
			{transferring && <TransferDialog onClose={() => setTransferring(false)} />}
		</ViewLayout>
	);
}

import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Box, Button, Stack } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from 'src/components/ViewLayout';
import { useCompany } from '@/contexts/CompanyContext';
import { useItems } from '@/features/items/hooks/useItems';
import { useItemCategories } from '@/features/items/hooks/useItemCategories';
import { buildTree, CategoryNode } from '@/core/items/domain/rules/categoryTree';
import ItemsToolbar, { BehaviorFilter } from '../components/list/ItemsToolbar';
import ItemsGrid from '../components/list/ItemsGrid';
import ItemDetailDrawer from '../components/detail-drawer/ItemDetailDrawer';
import ItemFormDialog from '../components/dialogs/ItemFormDialog';
import ItemsCategorySubheader from '../components/header/ItemsCategorySubheader';
import { useItemsTab } from '../components/header/useItemsTab';
import { SEMEN_TAB } from '../components/header/itemTabs';
import SemenInventoryPanel from '@/ui/semen/components/SemenInventoryPanel';
import { useOriginState } from '@/hooks/useBackUrl';

const ITEM_PARAM = 'item';

const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * The company's catalog of articles and services. Search and behavior filter run on the loaded
 * list so the toggle counts stay right; category and state go to the backend.
 */
export default function ItemsView() {
	const navigate = useNavigate();
	const origin = useOriginState();
	const [searchParams, setSearchParams] = useSearchParams();
	const { activeCompanyId, companies } = useCompany();
	const [search, setSearch] = useState('');
	const [behavior, setBehavior] = useState<BehaviorFilter>('ALL');
	const [subcategoryId, setSubcategoryId] = useState<number | ''>('');
	const [receivingSemen, setReceivingSemen] = useState(false);
	const [includeInactive, setIncludeInactive] = useState(false);
	const [onlyAlerts, setOnlyAlerts] = useState(false);
	const [creating, setCreating] = useState(false);


	const { data: categories = [] } = useItemCategories();
	const tab = useItemsTab(categories);
	const rootCategoryId = tab.rootCategoryId;
	const isSemen = tab.tabKey === SEMEN_TAB;
	const effectiveCategoryId = subcategoryId !== '' ? subcategoryId : (rootCategoryId !== '' ? rootCategoryId : undefined);
	const { data: items = [], isLoading } = useItems({ categoryId: effectiveCategoryId, includeInactive });
	const categoryTree = useMemo(() => buildTree(categories), [categories]);

	// Find active root category node to discover direct subcategories
	const activeRootNode = useMemo<CategoryNode | null>(() => {
		if (rootCategoryId === '') return null;
		return categoryTree.find((node) => node.id === rootCategoryId) ?? null;
	}, [categoryTree, rootCategoryId]);

	const directSubcategories = useMemo(() => {
		return activeRootNode ? activeRootNode.children : [];
	}, [activeRootNode]);

	useEffect(() => {
		if (searchParams.get('new') === '1') {
			setCreating(true);
			const next = new URLSearchParams(searchParams);
			next.delete('new');
			setSearchParams(next, { replace: true });
		}
	}, [searchParams, setSearchParams]);

	// In the URL, so «Volver» from its full record finds the drawer open.
	const openItemId = Number(searchParams.get(ITEM_PARAM)) || null;
	const showItem = (itemId: number | null) =>
		setSearchParams(
			(params) => {
				if (itemId === null) params.delete(ITEM_PARAM);
				else params.set(ITEM_PARAM, String(itemId));

				return params;
			},
			{ replace: true }
		);

	const hasAlert = (i: (typeof items)[number]) => !!i.stock && (i.stock.hasNegative || i.stock.hasCritical);
	const alertsCount = items.filter(hasAlert).length;
	const searched = useMemo(() => {
		const term = normalize(search.trim());
		const alerted = onlyAlerts ? items.filter(hasAlert) : items;
		return term ? alerted.filter((i) => normalize(`${i.code} ${i.name}`).includes(term)) : alerted;
	}, [items, search, onlyAlerts]);

	const counts = useMemo(
		() => ({
			ALL: searched.length,
			STOCKED_ARTICLE: searched.filter((i) => i.behavior === 'STOCKED_ARTICLE').length,
			EXPENSE_ARTICLE: searched.filter((i) => i.behavior === 'EXPENSE_ARTICLE').length,
			SERVICE: searched.filter((i) => i.behavior === 'SERVICE').length
		}),
		[searched]
	);
	const visible = behavior === 'ALL' ? searched : searched.filter((i) => i.behavior === behavior);
	const companyName = companies.find((c) => c.id === activeCompanyId)?.name;

	return (
		<ViewLayout
			title="Artículos y servicios"
			subtitle={`Catálogo de lo que la empresa compra o usa${companyName ? ` · ${companyName}` : ''}.`}
			subHeader={
				<ItemsCategorySubheader
					resolved={tab.resolved}
					activeTabKey={tab.tabKey}
					activeOtherId={tab.otherId}
					onSelectTab={(key) => {
						tab.selectTab(key);
						setSubcategoryId('');
					}}
					onSelectOther={(id) => {
						tab.selectOther(id);
						setSubcategoryId('');
					}}
				/>
			}
			actions={
				<Button
					variant="contained"
					startIcon={<FuseSvgIcon size={20}>heroicons-outline:plus-circle</FuseSvgIcon>}
					onClick={() => (isSemen ? setReceivingSemen(true) : setCreating(true))}
					sx={{ bgcolor: 'primary.main', borderRadius: '6px', px: 3, fontWeight: 600, textTransform: 'none', boxShadow: 'none', '&:hover': { bgcolor: 'primary.dark' } }}
				>
					{isSemen ? 'Ingresar semen' : 'Nuevo ítem'}
				</Button>
			}
		>
			{isSemen ? (
				<SemenInventoryPanel receiving={receivingSemen} onCloseReceipt={() => setReceivingSemen(false)} onOpenReceipt={() => setReceivingSemen(true)} />
			) : (
				<Stack spacing={2} component="main">
					<ItemsToolbar
						search={search}
						onSearch={setSearch}
						behavior={behavior}
						onBehavior={setBehavior}
						counts={counts}
						includeInactive={includeInactive}
						onIncludeInactive={setIncludeInactive}
						onlyAlerts={onlyAlerts}
						onOnlyAlerts={setOnlyAlerts}
						alertsCount={alertsCount}
						subcategories={directSubcategories}
						parentCategoryName={activeRootNode?.name ?? ''}
						activeSubcategoryId={subcategoryId}
						onSelectSubcategory={setSubcategoryId}
					/>
					<Box>
						<ItemsGrid
							items={visible}
							loading={isLoading}
							emptyMessage={items.length === 0 ? 'Todavía no cargaste artículos ni servicios.' : 'Ningún ítem coincide con los filtros.'}
							onOpen={(item) => showItem(item.id)}
						/>
					</Box>
				</Stack>
			)}

			<ItemDetailDrawer
				itemId={openItemId}
				listed={items.find((i) => i.id === openItemId) ?? null}
				onClose={() => showItem(null)}
			/>

			<ItemFormDialog
				open={creating}
				onClose={() => setCreating(false)}
				onSaved={(item) => navigate(`/items/${item.id}`, { state: origin })}
			/>
		</ViewLayout>
	);
}

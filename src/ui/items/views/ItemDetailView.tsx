import { useState } from 'react';
import { Link as RouterLink, useLocation, useParams, useSearchParams } from 'react-router';
import { Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import ViewLayout from 'src/components/ViewLayout';
import { useItem } from '@/features/items/hooks/useItems';
import { useSetItemActive } from '@/features/items/hooks/useItemMutations';
import ItemHeaderActions from '../components/detail/ItemHeaderActions';
import ItemDetailTabs, { type ItemDetailTab } from '../components/detail/ItemDetailTabs';
import ItemSummaryTab from '../components/detail/summary/ItemSummaryTab';
import ItemPresentationsTab from '../components/detail/ItemPresentationsTab';
import ItemProvidersTab from '../components/detail/ItemProvidersTab';
import ItemStockTab from '../components/stock/ItemStockTab';
import ItemKardexTab from '../components/stock/ItemKardexTab';
import ItemFormDialog from '../components/dialogs/ItemFormDialog';
import ItemPresentationDialog from '../components/dialogs/ItemPresentationDialog';
import ItemProvidersDialog from '../components/dialogs/ItemProvidersDialog';
import SetActiveDialog from '../components/dialogs/SetActiveDialog';
import { useBackUrl } from '@/hooks/useBackUrl';

const TABS: ItemDetailTab[] = ['general', 'presentations', 'providers', 'stock', 'kardex'];

/**
 * `/items/:itemId`: dedicated item sheet (mirrors PartnerDetailView) with tabs for General,
 * Presentations, Providers, and Stock/Kardex for stock-tracked items.
 */
export default function ItemDetailView() {
	const { itemId } = useParams();
	const id = /^\d+$/.test(itemId ?? '') ? Number(itemId) : null;
	const { state } = useLocation();
	const backUrl = useBackUrl('/items');
	const [searchParams, setSearchParams] = useSearchParams();
	const tab = (TABS.find((t) => t === searchParams.get('tab')) ?? 'general') as ItemDetailTab;
	const { data: item, isLoading, isError } = useItem(id);
	const { mutateAsync: setActive } = useSetItemActive();
	const [editing, setEditing] = useState(false);
	const [toggling, setToggling] = useState(false);
	const [addingPresentation, setAddingPresentation] = useState(false);
	const [editingProviders, setEditingProviders] = useState(false);

	const changeTab = (next: ItemDetailTab) =>
		setSearchParams(
			(params) => {
				params.set('tab', next);
				return params;
			},
			{ replace: true, state }
		);

	if (isLoading) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
				<CircularProgress />
			</Box>
		);
	}

	if (!id || isError || !item) {
		return (
			<Stack alignItems="center" spacing={2} sx={{ p: 8 }}>
				<Typography variant="h6">No se encontró el artículo o servicio.</Typography>
				<Button component={RouterLink} to="/items" variant="contained" sx={{ textTransform: 'none' }}>
					Volver a Artículos y servicios
				</Button>
			</Stack>
		);
	}

	const subtitleParts = [
		item.code,
		item.category?.path ?? null,
		item.isActive ? null : 'Desactivado'
	].filter(Boolean);

	return (
		<ViewLayout
			title={item.name}
			subtitle={subtitleParts.join(' · ')}
			className=""
			backUrl={backUrl}
			breadcrumbs={[
				{ title: 'Artículos y servicios', url: '/items' },
				{ title: item.name, url: `/items/${item.id}` }
			]}
			actions={
				<ItemHeaderActions
					isActive={item.isActive}
					onEdit={() => setEditing(true)}
					onToggleActive={() => setToggling(true)}
					onAddPresentation={() => setAddingPresentation(true)}
					onEditProviders={() => setEditingProviders(true)}
				/>
			}
			subHeader={
				<ItemDetailTabs
					value={tab}
					presentationsCount={item.presentations.length}
					providersCount={item.providers.length}
					trackStock={item.trackStock}
					onChange={changeTab}
				/>
			}
		>
			{tab === 'general' && (
				<ItemSummaryTab
					item={item}
					onAddPresentation={() => setAddingPresentation(true)}
					onEditProviders={() => setEditingProviders(true)}
					onShowPresentations={() => changeTab('presentations')}
					onShowProviders={() => changeTab('providers')}
				/>
			)}
			{tab === 'presentations' && <ItemPresentationsTab item={item} />}
			{tab === 'providers' && <ItemProvidersTab item={item} />}
			{tab === 'stock' && item.trackStock && <ItemStockTab item={item} />}
			{tab === 'kardex' && item.trackStock && <ItemKardexTab item={item} />}

			<ItemFormDialog open={editing} item={item} onClose={() => setEditing(false)} />
			<ItemPresentationDialog
				open={addingPresentation}
				item={item}
				onClose={() => setAddingPresentation(false)}
			/>
			<ItemProvidersDialog
				open={editingProviders}
				item={item}
				onClose={() => setEditingProviders(false)}
			/>
			<SetActiveDialog
				open={toggling}
				onClose={() => setToggling(false)}
				subject={item.name}
				activate={!item.isActive}
				consequence={
					item.isActive
						? 'Sigue en el catálogo, pero no se ofrece para cargar compras ni consumos.'
						: 'Vuelve a ofrecerse para cargar compras y consumos.'
				}
				onConfirm={() => setActive({ id: item.id, active: !item.isActive })}
			/>
		</ViewLayout>
	);
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import DetailDrawer from '@/components/detail-drawer/DetailDrawer';
import DrawerActions, { type DrawerMainAction, type DrawerMenuItem } from '@/components/detail-drawer/DrawerActions';
import DrawerHero from '@/components/detail-drawer/DrawerHero';
import DrawerTabs from '@/components/detail-drawer/DrawerTabs';
import type { Item } from '@/core/items/domain/entities/Item';
import type { ItemBehavior } from '@/core/items/domain/rules/itemBehavior';
import type { WarehouseStock } from '@/core/stock/domain/entities/ItemStock';
import { formatQuantity } from '@/core/stock/domain/rules/quantityFormat';
import { useItem } from '@/features/items/hooks/useItems';
import { useItemStock } from '@/features/stock/hooks/useItemStock';
import { useOriginState } from '@/hooks/useBackUrl';
import ItemDrawerDetailsTab from './ItemDrawerDetailsTab';
import ItemDrawerDialogs, { type ItemDrawerDialog } from './ItemDrawerDialogs';
import ItemDrawerMovementsTab from './ItemDrawerMovementsTab';
import ItemDrawerSummaryTab from './ItemDrawerSummaryTab';
import { itemReading } from './itemReading';

type ItemTab = 'summary' | 'details' | 'moves';

const BEHAVIOR_ICON: Record<ItemBehavior, string> = {
	STOCKED_ARTICLE: 'heroicons-outline:cube',
	EXPENSE_ARTICLE: 'heroicons-outline:shopping-bag',
	SERVICE: 'heroicons-outline:truck'
};

interface ItemDetailDrawerProps {
	/** The chosen item; null keeps the drawer closed. */
	itemId: number | null;
	/** The same item as its list has it, drawn while its detail loads. */
	listed: Item | null;
	onClose: () => void;
}

/** The sheet of an article or service over the catalog, with the pattern of the paddock's drawer. */
export default function ItemDetailDrawer({ itemId, listed, onClose }: ItemDetailDrawerProps) {
	const navigate = useNavigate();
	const origin = useOriginState();
	const [tab, setTab] = useState<ItemTab>('summary');
	const [dialog, setDialog] = useState<ItemDrawerDialog | null>(null);
	// The last item stays drawn while the drawer slides out.
	const [shownId, setShownId] = useState(itemId);
	const [shownListed, setShownListed] = useState(listed);

	if (itemId !== null && itemId !== shownId) setShownId(itemId);

	if (listed && listed !== shownListed) setShownListed(listed);

	const { data: item, isError } = useItem(shownId);
	const { data: stock, isError: stockFailed } = useItemStock(item?.trackStock ? item.id : null);
	const drawn = item ?? (shownListed?.id === shownId ? shownListed : null);
	const warehouses = stock?.warehouses ?? null;

	useEffect(() => setTab('summary'), [shownId]);

	if (shownId === null) return null;

	const open = (path: string) => navigate(path, { state: origin });
	const count = (warehouse: WarehouseStock) => setDialog({ kind: 'count', stock: warehouse });
	const label = `Ficha de ${drawn?.name ?? 'artículo o servicio'}`;
	const edit: DrawerMenuItem = {
		label: 'Editar datos',
		icon: 'heroicons-outline:pencil-square',
		onSelect: () => setDialog({ kind: 'edit' })
	};
	const canCount = Boolean(warehouses && warehouses.length > 0);

	const mainAction = (): DrawerMainAction | null => {
		if (!item) return null;

		if (!canCount || !warehouses) return { label: edit.label, onClick: edit.onSelect };

		if (warehouses.length === 1) return { label: 'Contar stock', onClick: () => count(warehouses[0]) };

		return {
			label: 'Contar stock',
			items: warehouses.map((warehouse) => ({
				label: warehouse.warehouse.name ?? warehouse.warehouse.code ?? 'Almacén',
				detail: formatQuantity(warehouse.quantity, item.unit?.symbol),
				icon: 'heroicons-outline:archive-box',
				onSelect: () => count(warehouse)
			}))
		};
	};

	const moreItems: DrawerMenuItem[] = item
		? [
				...(canCount
					? [
							edit,
							{
								label: 'Transferir a otro almacén',
								icon: 'heroicons-outline:arrows-right-left',
								onSelect: () => setDialog({ kind: 'transfer' })
							}
						]
					: []),
				{
					label: 'Agregar presentación',
					icon: 'heroicons-outline:plus-circle',
					disabled: !item.isActive,
					onSelect: () => setDialog({ kind: 'presentation' })
				},
				{
					label: 'Editar proveedores',
					icon: 'heroicons-outline:truck',
					onSelect: () => setDialog({ kind: 'providers' })
				},
				{
					label: item.isActive ? 'Desactivar ítem' : 'Reactivar ítem',
					icon: item.isActive ? 'heroicons-outline:archive-box-x-mark' : 'heroicons-outline:arrow-path',
					onSelect: () => setDialog({ kind: 'active' })
				}
			]
		: [];

	return (
		<>
			<DetailDrawer
				open={itemId !== null}
				label={label}
				onClose={onClose}
				hero={
					<DrawerHero
						mark={
							<FuseSvgIcon size={28}>{BEHAVIOR_ICON[drawn?.behavior ?? 'STOCKED_ARTICLE']}</FuseSvgIcon>
						}
						title={drawn?.name ?? 'Artículo o servicio'}
						subtitle={drawn ? [drawn.code, drawn.category?.name].filter(Boolean).join(' · ') : ''}
						reading={
							drawn
								? itemReading(drawn, warehouses ?? [])
								: { tone: 'neutral', figure: isError ? 'No se encontró' : 'Cargando…' }
						}
						onClose={onClose}
					/>
				}
				tabs={
					<DrawerTabs<ItemTab>
						value={tab}
						label={label}
						tabs={[
							{ key: 'summary', label: 'Resumen' },
							{ key: 'details', label: 'Detalles' },
							{ key: 'moves', label: 'Movimientos' }
						]}
						onChange={setTab}
					/>
				}
				actions={
					drawn && (
						<DrawerActions
							main={mainAction()}
							openLabel="Ver ficha"
							onOpen={() => open(`/items/${drawn.id}`)}
							moreItems={moreItems}
						/>
					)
				}
			>
				{!item && (
					<Typography sx={{ py: 1, fontSize: 'data', color: 'text.secondary' }}>
						{isError ? 'No se pudo leer este artículo o servicio.' : 'Cargando la ficha…'}
					</Typography>
				)}
				{item && tab === 'summary' && (
					<ItemDrawerSummaryTab
						item={item}
						warehouses={warehouses}
						stockFailed={stockFailed}
						onCount={count}
						onEditProviders={() => setDialog({ kind: 'providers' })}
						onOpenProvider={(id) => open(`/partners/${id}`)}
					/>
				)}
				{item && tab === 'details' && (
					<ItemDrawerDetailsTab
						item={item}
						onAddPresentation={() => setDialog({ kind: 'presentation' })}
					/>
				)}
				{item && tab === 'moves' && (
					<ItemDrawerMovementsTab
						item={item}
						onOpenOperation={(id) => open(`/item-documents/${id}`)}
						onOpenDocument={(id) => open(`/fiscal-documents/${id}`)}
					/>
				)}
			</DetailDrawer>
			{item && (
				<ItemDrawerDialogs
					item={item}
					dialog={dialog}
					onClose={() => setDialog(null)}
				/>
			)}
		</>
	);
}

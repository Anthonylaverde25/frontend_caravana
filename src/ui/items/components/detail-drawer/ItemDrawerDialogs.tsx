import type { ItemDetail } from '@/core/items/domain/entities/Item';
import type { WarehouseStock } from '@/core/stock/domain/entities/ItemStock';
import { useSetItemActive } from '@/features/items/hooks/useItemMutations';
import TransferDialog from '@/ui/stock/components/transfer/TransferDialog';
import ItemFormDialog from '../dialogs/ItemFormDialog';
import ItemPresentationDialog from '../dialogs/ItemPresentationDialog';
import ItemProvidersDialog from '../dialogs/ItemProvidersDialog';
import SetActiveDialog from '../dialogs/SetActiveDialog';
import CountStockDialog from '../stock/CountStockDialog';

export type ItemDrawerDialog =
	| { kind: 'edit' | 'presentation' | 'providers' | 'active' | 'transfer' }
	| { kind: 'count'; stock: WarehouseStock };

interface ItemDrawerDialogsProps {
	item: ItemDetail;
	dialog: ItemDrawerDialog | null;
	onClose: () => void;
}

/** The dialogs of the item page, opened from its drawer. */
export default function ItemDrawerDialogs({ item, dialog, onClose }: ItemDrawerDialogsProps) {
	const { mutateAsync: setActive } = useSetItemActive();
	const kind = dialog?.kind;

	return (
		<>
			<ItemFormDialog
				open={kind === 'edit'}
				item={item}
				onClose={onClose}
			/>
			<ItemPresentationDialog
				open={kind === 'presentation'}
				item={item}
				onClose={onClose}
			/>
			<ItemProvidersDialog
				open={kind === 'providers'}
				item={item}
				onClose={onClose}
			/>
			<SetActiveDialog
				open={kind === 'active'}
				onClose={onClose}
				subject={item.name}
				activate={!item.isActive}
				consequence={
					item.isActive
						? 'Sigue en el catálogo, pero no se ofrece para cargar compras ni consumos.'
						: 'Vuelve a ofrecerse para cargar compras y consumos.'
				}
				onConfirm={() => setActive({ id: item.id, active: !item.isActive })}
			/>
			{dialog?.kind === 'count' && (
				<CountStockDialog
					item={item}
					stock={dialog.stock}
					onClose={onClose}
				/>
			)}
			{kind === 'transfer' && (
				<TransferDialog
					item={{ id: item.id, unitId: item.unit?.id ?? null }}
					onClose={onClose}
				/>
			)}
		</>
	);
}

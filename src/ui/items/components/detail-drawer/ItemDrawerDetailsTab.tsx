import DrawerAction from '@/components/detail-drawer/DrawerAction';
import DrawerFact from '@/components/detail-drawer/DrawerFact';
import { DrawerList, DrawerRow } from '@/components/detail-drawer/DrawerList';
import type { ItemDetail } from '@/core/items/domain/entities/Item';
import { behaviorInfo } from '@/core/items/domain/rules/itemBehavior';
import { formatQuantity } from '@/core/items/domain/rules/presentationName';

interface ItemDrawerDetailsTabProps {
	item: ItemDetail;
	onAddPresentation: () => void;
}

/** What the item is in the catalog, whatever there is of it: kind, category, unit and presentations. */
export default function ItemDrawerDetailsTab({ item, onAddPresentation }: ItemDrawerDetailsTabProps) {
	const behavior = behaviorInfo(item.behavior);
	const { unit, presentations } = item;

	return (
		<>
			<DrawerFact
				icon="heroicons-outline:cube"
				label="Qué es"
				value={behavior.label}
				detail={behavior.description}
			/>
			<DrawerFact
				icon="heroicons-outline:tag"
				label="Categoría"
				value={item.category?.path ?? 'Sin categoría'}
			/>
			<DrawerFact
				icon="lucide:ruler"
				label="Unidad"
				value={unit ? `${unit.name} (${unit.symbol})` : 'Sin unidad'}
				detail={item.hasMovements ? 'Ya tuvo movimientos: no se puede cambiar' : undefined}
			/>
			<DrawerList
				title="Presentaciones"
				unit={presentations.length > 0 ? unit?.symbol : undefined}
				empty={
					presentations.length === 0
						? `Ninguna: se carga directamente en ${unit?.name.toLowerCase() ?? 'su unidad'}.`
						: undefined
				}
			>
				{presentations.map((presentation) => (
					<DrawerRow
						key={presentation.id}
						name={presentation.name}
						detail={presentation.isActive ? undefined : 'Desactivada'}
						value={formatQuantity(presentation.factorToItemUnit)}
					/>
				))}
			</DrawerList>
			{item.isActive && (
				<DrawerAction
					label="Agregar presentación"
					text="Agregar presentación"
					edge="start"
					onClick={onAddPresentation}
				/>
			)}
		</>
	);
}

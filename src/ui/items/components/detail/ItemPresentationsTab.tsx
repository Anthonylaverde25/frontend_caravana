import { useState } from 'react';
import { Alert, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridStatusCell } from 'src/components/sheet-grid/SheetGridStatusCell';
import { SheetGridEmptyRow } from 'src/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import { ItemDetail, ItemPresentation } from '@/core/items/domain/entities/Item';
import { formatQuantity } from '@/core/items/domain/rules/presentationName';
import { useSetItemPresentationActive } from '@/features/items/hooks/useItemMutations';
import RowActionsMenu from '../settings/RowActionsMenu';
import ItemPresentationDialog from '../dialogs/ItemPresentationDialog';
import SetActiveDialog from '../dialogs/SetActiveDialog';
import ItemSection, { ItemSectionAction } from './summary/ItemSection';

/** The packages the item is bought in, converted to its unit (D16). */
export default function ItemPresentationsTab({ item }: { item: ItemDetail }) {
	const { headSx, indexSx, textCellSx, zebraBg } = useGridCellStyles();
	const { mutateAsync: setActive } = useSetItemPresentationActive();
	const [editing, setEditing] = useState<ItemPresentation | null | undefined>(undefined);
	const [toggling, setToggling] = useState<ItemPresentation | null>(null);
	const symbol = item.unit?.symbol ?? '';

	return (
		<ItemSection
			title="Presentaciones comerciales"
			actions={
				<ItemSectionAction
					label="Agregar presentación"
					disabled={!item.isActive}
					onClick={() => setEditing(null)}
				/>
			}
		>
			<SheetGrid minWidth={560}>
				<TableHead>
					<TableRow>
						<TableCell sx={indexSx}>#</TableCell>
						<TableCell sx={headSx}>Nombre</TableCell>
						<TableCell sx={{ ...headSx, width: 160 }} align="right">Contiene</TableCell>
						<TableCell sx={{ ...headSx, width: 110 }}>Estado</TableCell>
						<TableCell sx={{ ...headSx, width: 48, borderRight: 0 }} />
					</TableRow>
				</TableHead>
				<TableBody>
					{item.presentations.length === 0 && (
						<SheetGridEmptyRow colSpan={5}>Sin presentaciones: se carga directamente en {symbol || 'su unidad'}.</SheetGridEmptyRow>
					)}
					{item.presentations.map((p, index) => {
						const muted = p.isActive ? {} : { color: 'text.disabled' };
						return (
							<TableRow key={p.id} hover sx={{ bgcolor: index % 2 === 1 ? zebraBg : undefined }}>
								<TableCell sx={indexSx}>{index + 1}</TableCell>
								<TableCell sx={{ ...textCellSx, fontWeight: 600, ...muted }}>{p.name}</TableCell>
								<TableCell sx={{ ...textCellSx, ...muted }} align="right">{formatQuantity(p.factorToItemUnit)} {symbol}</TableCell>
								<TableCell sx={{ ...textCellSx, ...muted }}>{p.isActive ? 'Activa' : 'Desactivada'}</TableCell>
								<SheetGridStatusCell>
									<RowActionsMenu actions={[
										{ label: 'Editar', onClick: () => setEditing(p) },
										{ label: p.isActive ? 'Desactivar' : 'Reactivar', onClick: () => setToggling(p) }
									]} />
								</SheetGridStatusCell>
							</TableRow>
						);
					})}
				</TableBody>
			</SheetGrid>
			<Alert severity="info" sx={{ fontSize: 'support', py: 0.5 }}>
				Al cargar una compra vas a poder poner, por ejemplo, "10 {item.presentations[0]?.name ?? `Frascos × 500 ${symbol}`}" y el sistema la registra en {symbol || 'la unidad del ítem'}.
			</Alert>

			<ItemPresentationDialog open={editing !== undefined} item={item} presentation={editing ?? undefined} onClose={() => setEditing(undefined)} />
			<SetActiveDialog
				open={!!toggling}
				onClose={() => setToggling(null)}
				subject={toggling ? `la presentación ${toggling.name}` : ''}
				activate={!toggling?.isActive}
				consequence={toggling?.isActive ? 'Deja de ofrecerse al cargar compras.' : 'Vuelve a ofrecerse al cargar compras.'}
				onConfirm={() => setActive({ itemId: item.id, presentationId: toggling!.id, active: !toggling!.isActive })}
			/>
		</ItemSection>
	);
}

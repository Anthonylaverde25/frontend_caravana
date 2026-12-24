import { TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { SheetGrid } from '@/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from '@/components/sheet-grid/SheetGridEmptyRow';
import { SheetGridStatusCell } from '@/components/sheet-grid/SheetGridStatusCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { Forage } from '@/core/forages/domain/entities/Forage';
import RowActionsMenu from '@/ui/items/components/settings/RowActionsMenu';

interface ForagesGridProps {
	forages: Forage[];
	onEdit: (forage: Forage) => void;
	onToggle: (forage: Forage) => void;
	/** Without settings.livestock.write the rows carry no actions. */
	readOnly: boolean;
}

/** One row per forage; a switched-off one shows in grey and can be switched on again. */
export default function ForagesGrid({ forages, onEdit, onToggle, readOnly }: ForagesGridProps) {
	const { headSx, indexSx, textCellSx } = useGridCellStyles();

	return (
		<SheetGrid
			minWidth={640}
			maxHeight={{ xs: 520, lg: 'calc(var(--page-height, 100vh) - 380px)' }}
		>
			<TableHead>
				<TableRow>
					<TableCell sx={indexSx}>#</TableCell>
					<TableCell sx={headSx}>Nombre</TableCell>
					<TableCell sx={headSx}>Nombre científico</TableCell>
					<TableCell sx={{ ...headSx, width: 120 }}>Familia</TableCell>
					<TableCell sx={{ ...headSx, width: 100 }}>Duración</TableCell>
					<TableCell sx={{ ...headSx, width: 110 }}>Estado</TableCell>
					<TableCell sx={{ ...headSx, width: 48 }} />
				</TableRow>
			</TableHead>
			<TableBody>
				{forages.length === 0 && (
					<SheetGridEmptyRow colSpan={7}>
						Ningún forraje coincide. Podés agregarlo con «Nuevo forraje».
					</SheetGridEmptyRow>
				)}
				{forages.map((forage, index) => {
					const cell = forage.isActive ? textCellSx : { ...textCellSx, color: 'text.disabled' };

					return (
						<TableRow
							key={forage.id}
							hover
						>
							<TableCell sx={indexSx}>{index + 1}</TableCell>
							<TableCell sx={{ ...cell, fontWeight: 600 }}>{forage.name}</TableCell>
							<TableCell sx={{ ...cell, fontStyle: 'italic' }}>{forage.scientificName ?? '—'}</TableCell>
							<TableCell sx={cell}>{forage.familyLabel}</TableCell>
							<TableCell sx={cell}>{forage.lifeCycleLabel}</TableCell>
							<TableCell sx={cell}>{forage.isActive ? 'Activo' : 'Desactivado'}</TableCell>
							<SheetGridStatusCell>
								{!readOnly && (
									<RowActionsMenu
										actions={[
											{ label: 'Editar', onClick: () => onEdit(forage) },
											{
												label: forage.isActive ? 'Desactivar' : 'Activar',
												onClick: () => onToggle(forage)
											}
										]}
									/>
								)}
							</SheetGridStatusCell>
						</TableRow>
					);
				})}
			</TableBody>
		</SheetGrid>
	);
}

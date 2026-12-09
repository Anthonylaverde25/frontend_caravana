import { TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridTagCell } from 'src/components/sheet-grid/SheetGridTagCell';
import { SheetGridStatusCell } from 'src/components/sheet-grid/SheetGridStatusCell';
import { SheetGridEmptyRow } from 'src/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import { formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import RowActionsMenu from '@/ui/items/components/settings/RowActionsMenu';

interface PaddocksGridProps {
	paddocks: Paddock[];
	onEdit: (p: Paddock) => void;
	onArchive: (p: Paddock) => void;
	onReactivate: (p: Paddock) => void;
	/** Without settings.livestock.write the rows carry no actions. */
	readOnly?: boolean;
}

const COLUMNS = 6;

/** One row per paddock or pen; an archived one shows in grey and can be reactivated. */
export default function PaddocksGrid({ paddocks, onEdit, onArchive, onReactivate, readOnly = false }: PaddocksGridProps) {
	const { headSx, indexSx, textCellSx } = useGridCellStyles();

	return (
		<SheetGrid minWidth={560} maxHeight={{ xs: 520, lg: 'calc(100vh - 340px)' }}>
			<TableHead>
				<TableRow>
					<TableCell sx={indexSx}>#</TableCell>
					<TableCell sx={{ ...headSx, width: 120 }}>Código</TableCell>
					<TableCell sx={headSx}>Nombre</TableCell>
					<TableCell sx={{ ...headSx, width: 110 }}>Tipo</TableCell>
					<TableCell sx={{ ...headSx, width: 120 }} align="right">Superficie (ha)</TableCell>
					<TableCell sx={{ ...headSx, width: 48 }} />
				</TableRow>
			</TableHead>
			<TableBody>
				{paddocks.length === 0 && <SheetGridEmptyRow colSpan={COLUMNS}>Todavía no hay potreros. Cargá el primero con «Nuevo potrero».</SheetGridEmptyRow>}
				{paddocks.map((p, index) => {
					const muted = p.isActive ? {} : { color: 'text.disabled' };
					return (
						<TableRow key={p.id} hover>
							<TableCell sx={indexSx}>{index + 1}</TableCell>
							<SheetGridTagCell tag={p.code ?? '—'} caption={p.isActive ? undefined : 'archivado'} />
							<TableCell sx={{ ...textCellSx, fontWeight: 600, ...muted }}>{p.name}</TableCell>
							<TableCell sx={{ ...textCellSx, ...muted }}>{p.kindLabel}</TableCell>
							<TableCell sx={{ ...textCellSx, ...muted }} align="right">{formatHa(p.areaHa)?.replace(' ha', '') ?? '—'}</TableCell>
							<SheetGridStatusCell>
								{!readOnly && (
									<RowActionsMenu
										actions={[
											{ label: 'Editar', onClick: () => onEdit(p) },
											p.isActive ? { label: 'Archivar', onClick: () => onArchive(p) } : { label: 'Reactivar', onClick: () => onReactivate(p) }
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

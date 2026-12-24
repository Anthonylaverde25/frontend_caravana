import { TableBody, TableCell, TableHead, TableRow, Tooltip } from '@mui/material';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridTagCell } from 'src/components/sheet-grid/SheetGridTagCell';
import { SheetGridStatusCell } from 'src/components/sheet-grid/SheetGridStatusCell';
import { SheetGridEmptyRow } from 'src/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import { Paddock } from '@/core/paddocks/domain/entities/Paddock';
import { formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { measuredArea, signedPct } from '@/core/paddocks/domain/rules/boundaryRules';
import RowActionsMenu from '@/ui/items/components/settings/RowActionsMenu';

interface PaddocksGridProps {
	paddocks: Paddock[];
	onEdit: (p: Paddock) => void;
	onArchive: (p: Paddock) => void;
	onReactivate: (p: Paddock) => void;
	/** «Usar las medidas»: the measured hectares become the declared ones (DI5). */
	onAdoptMeasured: (p: Paddock) => void;
	/** Without settings.livestock.write the rows carry no actions. */
	readOnly?: boolean;
}

const COLUMNS = 7;

const plainHa = (value: string | null) => formatHa(value)?.replace(' ha', '') ?? '—';

/** One row per paddock or pen; an archived one shows in grey and can be reactivated. */
export default function PaddocksGrid({ paddocks, onEdit, onArchive, onReactivate, onAdoptMeasured, readOnly = false }: PaddocksGridProps) {
	const { headSx, indexSx, textCellSx } = useGridCellStyles();

	return (
		<SheetGrid minWidth={560} maxHeight={{ xs: 520, lg: 'calc(var(--page-height, 100vh) - 340px)' }}>
			<TableHead>
				<TableRow>
					<TableCell sx={indexSx}>#</TableCell>
					<TableCell sx={{ ...headSx, width: 120 }}>Código</TableCell>
					<TableCell sx={headSx}>Nombre</TableCell>
					<TableCell sx={{ ...headSx, width: 110 }}>Tipo</TableCell>
					<TableCell sx={{ ...headSx, width: 120 }} align="right">Superficie (ha)</TableCell>
					<TableCell sx={{ ...headSx, width: 120 }} align="right">Medidas (ha)</TableCell>
					<TableCell sx={{ ...headSx, width: 48 }} />
				</TableRow>
			</TableHead>
			<TableBody>
				{paddocks.length === 0 && <SheetGridEmptyRow colSpan={COLUMNS}>Todavía no hay potreros. Cargá el primero con «Nuevo potrero».</SheetGridEmptyRow>}
				{paddocks.map((p, index) => {
					const muted = p.isActive ? {} : { color: 'text.disabled' };
					const measured = measuredArea(p);
					const flagged = p.isActive && !!measured?.mismatch;
					return (
						<TableRow key={p.id} hover>
							<TableCell sx={indexSx}>{index + 1}</TableCell>
							<SheetGridTagCell tag={p.code ?? '—'} caption={p.isActive ? undefined : 'archivado'} />
							<TableCell sx={{ ...textCellSx, fontWeight: 600, ...muted }}>{p.name}</TableCell>
							<TableCell sx={{ ...textCellSx, ...muted }}>{p.kindLabel}</TableCell>
							<TableCell sx={{ ...textCellSx, ...muted }} align="right">{plainHa(p.areaHa)}</TableCell>
							<Tooltip title={measured?.gapPct != null ? `${signedPct(measured.gapPct)} frente a las declaradas` : ''}>
								<TableCell sx={{ ...textCellSx, ...muted, ...(flagged ? { color: 'warning.dark', fontWeight: 700 } : {}) }} align="right">
									{measured ? plainHa(p.measuredAreaHa) : '—'}
								</TableCell>
							</Tooltip>
							<SheetGridStatusCell>
								{!readOnly && (
									<RowActionsMenu
										actions={[
											{ label: 'Editar', onClick: () => onEdit(p) },
											...(p.isActive && measured?.adoptable ? [{ label: 'Usar las medidas', onClick: () => onAdoptMeasured(p) }] : []),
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

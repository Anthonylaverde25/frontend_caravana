import { TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { CaravanSummary } from '@/core/caravans/domain/entities/CaravanSummary';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridTagCell } from 'src/components/sheet-grid/SheetGridTagCell';
import { SheetGridStatusCell } from 'src/components/sheet-grid/SheetGridStatusCell';
import { SheetGridEmptyRow } from 'src/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import { formatDate, formatKg } from '../../../utils/herdFormat';

interface BatchCaravansGridProps {
	rows: CaravanSummary[];
	/** Position of the first row in the whole list, so # keeps counting across pages. */
	offset: number;
	loading: boolean;
	emptyMessage: string;
	highlightId: number | null;
	onOpen: (caravan: CaravanSummary) => void;
}

const COLUMNS = 8;

function status(c: CaravanSummary): { label: string; color: string; info?: string } {
	if (c.is_dead) return { label: 'Muerta', color: 'error.main', info: 'Muerta: sólo se consulta' };

	if (c.exit) return { label: 'Vendida', color: 'text.secondary', info: 'Vendida: sólo se consulta' };

	return { label: 'Activa', color: 'success.dark' };
}

/** The batch's caravans as a read-only grid, like the items catalog; a row opens the caravan's file. */
export function BatchCaravansGrid({
	rows,
	offset,
	loading,
	emptyMessage,
	highlightId,
	onOpen
}: BatchCaravansGridProps) {
	const { headSx, indexSx, textCellSx, zebraBg, selectedBg } = useGridCellStyles();

	return (
		<SheetGrid minWidth={720}>
			<TableHead>
				<TableRow>
					<TableCell sx={indexSx}>#</TableCell>
					<TableCell sx={{ ...headSx, width: 130 }}>Caravana</TableCell>
					<TableCell sx={{ ...headSx, width: 80 }}>Sexo</TableCell>
					<TableCell sx={headSx}>Categoría</TableCell>
					<TableCell
						sx={{ ...headSx, width: 110 }}
						align="right"
					>
						Peso actual
					</TableCell>
					<TableCell sx={{ ...headSx, width: 100 }}>Ingreso</TableCell>
					<TableCell sx={{ ...headSx, width: 80 }}>Estado</TableCell>
					<TableCell sx={{ ...headSx, width: 48 }} />
				</TableRow>
			</TableHead>
			<TableBody>
				{loading && <SheetGridEmptyRow colSpan={COLUMNS}>Cargando caravanas…</SheetGridEmptyRow>}
				{!loading && rows.length === 0 && (
					<SheetGridEmptyRow colSpan={COLUMNS}>{emptyMessage}</SheetGridEmptyRow>
				)}
				{!loading &&
					rows.map((c, index) => {
						const s = status(c);
						const gone = s.info ? { color: 'text.disabled' } : {};

						return (
							<TableRow
								key={c.id}
								hover
								onClick={() => onOpen(c)}
								sx={{
									cursor: 'pointer',
									bgcolor: c.id === highlightId ? selectedBg : index % 2 === 1 ? zebraBg : undefined
								}}
							>
								<TableCell sx={indexSx}>{offset + index + 1}</TableCell>
								<SheetGridTagCell
									tag={c.label}
									caption={c.breed ?? undefined}
								/>
								<TableCell sx={{ ...textCellSx, ...gone }}>
									{c.sex === 'H' ? 'Hembra' : 'Macho'}
								</TableCell>
								<TableCell sx={{ ...textCellSx, whiteSpace: 'nowrap', ...gone }}>
									{c.category_name ?? c.category ?? '—'}
								</TableCell>
								<TableCell
									sx={{ ...textCellSx, fontWeight: 600, fontVariantNumeric: 'tabular-nums', ...gone }}
									align="right"
								>
									{formatKg(c.current_weight)}
								</TableCell>
								<TableCell sx={{ ...textCellSx, ...gone }}>
									{formatDate(c.batch_assigned_at ?? c.entry_date)}
								</TableCell>
								<TableCell sx={{ ...textCellSx, fontWeight: 600, color: s.color }}>{s.label}</TableCell>
								<SheetGridStatusCell info={s.info}>
									<FuseSvgIcon
										size={16}
										color="action"
									>
										heroicons-outline:chevron-right
									</FuseSvgIcon>
								</SheetGridStatusCell>
							</TableRow>
						);
					})}
			</TableBody>
		</SheetGrid>
	);
}

export default BatchCaravansGrid;

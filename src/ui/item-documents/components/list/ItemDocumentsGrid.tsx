import { Box, TableBody, TableCell, TableHead, TableRow, Tooltip, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from 'src/components/sheet-grid/SheetGridEmptyRow';
import { SheetGridStatusCell } from 'src/components/sheet-grid/SheetGridStatusCell';
import { SheetGridTagCell } from 'src/components/sheet-grid/SheetGridTagCell';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import { ItemDocument, StockDirection, transferRoute } from '@/core/stock/domain/entities/ItemDocument';
import { formatDate, formatMoney } from '@/core/stock/domain/rules/quantityFormat';

interface ItemDocumentsGridProps {
	documents: ItemDocument[];
	loading: boolean;
	emptyMessage: string;
	onOpen: (document: ItemDocument) => void;
}

interface DirectionBadgeMeta {
	icon: string;
	tooltip: string;
	colorKey: 'success' | 'error' | 'info' | 'disabled';
}

function directionMeta(direction: StockDirection | null): DirectionBadgeMeta {
	if (direction === 1) {
		return { icon: 'heroicons-outline:arrow-down-left', tooltip: 'Entrada · suma stock', colorKey: 'success' };
	}
	if (direction === -1) {
		return { icon: 'heroicons-outline:arrow-up-right', tooltip: 'Salida · resta stock', colorKey: 'error' };
	}
	if (direction === 0) {
		return { icon: 'heroicons-outline:currency-dollar', tooltip: 'Solo valor · ajusta costo sin mover unidades', colorKey: 'info' };
	}
	return { icon: 'heroicons-outline:minus-circle', tooltip: 'Sin cambio físico', colorKey: 'disabled' };
}

/** Where an operation came from: provider document, transfer route, reversal, service order, batch, or semen provider. */
const origin = (d: ItemDocument): string => {
	if (d.fiscalDocument) {
		return d.fiscalDocument.provider
			? `${d.fiscalDocument.label} · ${d.fiscalDocument.provider}`
			: d.fiscalDocument.label;
	}
	const route = transferRoute(d);
	if (route) return route;
	if (d.reverses) return `Anula el movimiento N.º ${d.reverses.number}`;
	if (d.serviceOrder) return `Orden ${d.serviceOrder.code ?? `N.º ${d.serviceOrder.id}`}`;
	if (d.batch) return `${d.batch.name}${d.headsTreated ? ` · ${d.headsTreated} cab.` : ''}`;
	if (d.provider?.name) return `Proveedor ${d.provider.name}`;
	return d.type === 'CONSUMPTION' ? 'Uso general' : '—';
};

/** Stock operations in load order, newest first; a row opens the operation. */
export default function ItemDocumentsGrid({ documents, loading, emptyMessage, onOpen }: ItemDocumentsGridProps) {
	const { headSx, indexSx, textCellSx, zebraBg, theme } = useGridCellStyles();

	const renderDirectionIcon = (direction: StockDirection | null) => {
		const meta = directionMeta(direction);
		const color =
			meta.colorKey === 'disabled'
				? theme.palette.text.disabled
				: theme.palette[meta.colorKey].main;

		return (
			<Tooltip title={meta.tooltip} arrow>
				<Box
					component="span"
					aria-label={meta.tooltip}
					sx={{
						width: 24,
						height: 24,
						borderRadius: '6px',
						flexShrink: 0,
						display: 'inline-flex',
						alignItems: 'center',
						justifyContent: 'center',
						color,
						bgcolor: alpha(color, 0.12)
					}}
				>
					<FuseSvgIcon size={15}>{meta.icon}</FuseSvgIcon>
				</Box>
			</Tooltip>
		);
	};

	return (
		<SheetGrid minWidth={840} maxHeight={{ xs: 520, lg: 'calc(var(--page-height, 100vh) - 350px)' }}>
			<TableHead>
				<TableRow>
					<TableCell sx={indexSx}>#</TableCell>
					<TableCell sx={{ ...headSx, width: 190 }}>Movimiento</TableCell>
					<TableCell sx={{ ...headSx, width: 94 }}>Fecha</TableCell>
					<TableCell sx={{ ...headSx, width: 88 }}>Depósito</TableCell>
					<TableCell sx={headSx}>Origen</TableCell>
					<TableCell sx={{ ...headSx, width: 190 }}>Ítems</TableCell>
					<TableCell sx={{ ...headSx, width: 126 }} align="right">Costo</TableCell>
					<TableCell sx={{ ...headSx, width: 48 }} />
				</TableRow>
			</TableHead>
			<TableBody>
				{loading && <SheetGridEmptyRow colSpan={8}>Cargando movimientos…</SheetGridEmptyRow>}
				{!loading && documents.length === 0 && <SheetGridEmptyRow colSpan={8}>{emptyMessage}</SheetGridEmptyRow>}
				{documents.map((d, index) => {
					const warehouseLabel = d.warehouse.code ?? d.warehouse.name ?? '—';
					const warehouseTitle = [d.warehouse.code, d.warehouse.name].filter(Boolean).join(' · ');

					return (
						<TableRow
							key={d.id}
							hover
							onClick={() => onOpen(d)}
							sx={{
								cursor: 'pointer',
								bgcolor: index % 2 === 1 ? zebraBg : undefined,
								opacity: d.reversedBy ? 0.62 : 1
							}}
						>
							<TableCell sx={indexSx}>{index + 1}</TableCell>
							<SheetGridTagCell
								leading={renderDirectionIcon(d.direction)}
								tag={`N.º ${d.number}`}
								caption={d.typeLabel}
								adornment={
									d.reversedBy ? (
										<Typography
											component="span"
											variant="caption"
											sx={{ color: 'warning.dark', fontWeight: 700, fontSize: '0.66rem' }}
										>
											Anulado
										</Typography>
									) : undefined
								}
							/>
							<TableCell sx={{ ...textCellSx, whiteSpace: 'nowrap' }}>{formatDate(d.occurredAt)}</TableCell>
							<TableCell sx={{ ...textCellSx, whiteSpace: 'nowrap', fontWeight: 600 }}>
								<Tooltip title={warehouseTitle || warehouseLabel}>
									<span>{warehouseLabel}</span>
								</Tooltip>
							</TableCell>
							<TableCell sx={{ ...textCellSx, fontWeight: 600 }}>{origin(d)}</TableCell>
							<TableCell sx={{ ...textCellSx, color: 'text.secondary' }}>{d.lines.map((l) => l.item.name).join(', ')}</TableCell>
							<TableCell sx={{ ...textCellSx, fontWeight: 700, whiteSpace: 'nowrap' }} align="right">
								{formatMoney(d.totalCost)}
								{d.hasUnvalued && (
									<Typography
										component="div"
										variant="caption"
										sx={{ color: 'warning.dark', fontWeight: 600, fontSize: '0.66rem', lineHeight: 1.2 }}
									>
										Sin valorizar
									</Typography>
								)}
							</TableCell>
							<SheetGridStatusCell info={d.reversedBy ? `Anulado por el movimiento N.º ${d.reversedBy.number}` : undefined}>
								<FuseSvgIcon size={16} color="action">heroicons-outline:chevron-right</FuseSvgIcon>
							</SheetGridStatusCell>
						</TableRow>
					);
				})}
			</TableBody>
		</SheetGrid>
	);
}

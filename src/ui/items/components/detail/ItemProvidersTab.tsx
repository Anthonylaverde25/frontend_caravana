import { useState } from 'react';
import { Alert, Link, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from 'src/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import { ItemDetail } from '@/core/items/domain/entities/Item';
import { formatDate, formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import { formatCuit } from '@/core/shared/domain/cuit';
import ItemProvidersDialog from '../dialogs/ItemProvidersDialog';
import ItemSection, { ItemSectionAction } from './summary/ItemSection';

/** Who sells the item, and the price and date of its last purchase to each one (derived, DS2). */
export default function ItemProvidersTab({ item }: { item: ItemDetail }) {
	const { headSx, indexSx, textCellSx, zebraBg } = useGridCellStyles();
	const [editing, setEditing] = useState(false);

	return (
		<ItemSection
			title="Proveedores que lo venden"
			actions={<ItemSectionAction label="Editar proveedores" icon="edit" onClick={() => setEditing(true)} />}
		>
			<SheetGrid minWidth={900}>
				<TableHead>
					<TableRow>
						<TableCell sx={indexSx}>#</TableCell>
						<TableCell sx={headSx}>Proveedor</TableCell>
						<TableCell sx={{ ...headSx, width: 150 }}>CUIT</TableCell>
						<TableCell sx={{ ...headSx, width: 130 }} align="right">Demora (días)</TableCell>
						<TableCell sx={{ ...headSx, width: 100 }} align="center">Preferido</TableCell>
						<TableCell sx={{ ...headSx, width: 300, borderRight: 0 }}>Última compra</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{item.providers.length === 0 && <SheetGridEmptyRow colSpan={6}>Todavía no hay proveedores vinculados.</SheetGridEmptyRow>}
					{item.providers.map((p, index) => (
						<TableRow key={p.providerId} hover sx={{ bgcolor: index % 2 === 1 ? zebraBg : undefined }}>
							<TableCell sx={indexSx}>{index + 1}</TableCell>
							<TableCell sx={{ ...textCellSx, fontWeight: 600 }}>{p.name}</TableCell>
							<TableCell sx={{ ...textCellSx, fontVariantNumeric: 'tabular-nums' }}>{formatCuit(p.cuit)}</TableCell>
							<TableCell sx={textCellSx} align="right">{p.leadTimeDays ?? '—'}</TableCell>
							<TableCell sx={{ ...textCellSx, color: 'warning.main' }} align="center">
								{p.isPreferred ? <FuseSvgIcon size={18}>heroicons-solid:star</FuseSvgIcon> : ''}
							</TableCell>
							<TableCell sx={{ ...textCellSx, fontSize: 'data', borderRight: 0 }}>
								{p.lastPurchase ? (
									<>
										{formatDate(p.lastPurchase.issuedAt)} · {formatMoney(p.lastPurchase.unitPrice)} por {p.lastPurchase.inputLabel} ·{' '}
										<Link component={RouterLink} to={`/fiscal-documents/${p.lastPurchase.fiscalDocumentId}`} onClick={(e) => e.stopPropagation()}>
											{p.lastPurchase.label}
										</Link>
									</>
								) : (
									<Typography component="span" variant="body2" color="text.secondary">Sin compras cargadas</Typography>
								)}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</SheetGrid>
			<Alert severity="info" sx={{ fontSize: 'support', py: 0.5 }}>
				La última compra sale del último comprobante registrado de cada proveedor; uno anulado no cuenta.
			</Alert>

			<ItemProvidersDialog open={editing} item={item} onClose={() => setEditing(false)} />
		</ItemSection>
	);
}

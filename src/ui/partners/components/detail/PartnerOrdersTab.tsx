import { useNavigate } from 'react-router';
import { Box, Chip, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SheetGrid from '@/components/sheet-grid/SheetGrid';
import SheetGridEmptyRow from '@/components/sheet-grid/SheetGridEmptyRow';
import SheetGridStatusCell from '@/components/sheet-grid/SheetGridStatusCell';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { formatDate, formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import type { EntryOrderSummary } from '@/features/entry-orders/types';
import type { ExitOrderSummary } from '@/features/exit-orders/types';
import PartnerSection from './summary/PartnerSection';
import { EMPTY_PARTNER_VALUE } from '../../utils/partnerFormat';

interface PartnerOrdersTabProps {
	isLivestockSupplier: boolean;
	isLivestockCustomer: boolean;
	entryOrders: EntryOrderSummary[];
	exitOrders: ExitOrderSummary[];
}

/** Livestock entry and exit orders linked to the partner. */
export default function PartnerOrdersTab({
	isLivestockSupplier,
	isLivestockCustomer,
	entryOrders,
	exitOrders
}: PartnerOrdersTabProps) {
	const navigate = useNavigate();
	const { headSx, indexSx, textCellSx, zebraBg } = useGridCellStyles();

	return (
		<Box sx={{ '& > * + *': { borderTop: 1, borderColor: 'divider' } }}>
			{(isLivestockSupplier || entryOrders.length > 0) && (
				<PartnerSection title="Órdenes de ingreso (Compras de hacienda)">
					<SheetGrid minWidth={840} maxHeight={420}>
						<TableHead>
							<TableRow>
								<TableCell sx={indexSx}>#</TableCell>
								<TableCell sx={{ ...headSx, width: 130 }}>Orden</TableCell>
								<TableCell sx={{ ...headSx, width: 110 }}>Fecha compra</TableCell>
								<TableCell sx={{ ...headSx, minWidth: 180 }}>Establecimiento</TableCell>
								<TableCell sx={{ ...headSx, minWidth: 160 }}>Lote</TableCell>
								<TableCell sx={{ ...headSx, width: 90 }} align="right">Cabezas</TableCell>
								<TableCell sx={{ ...headSx, width: 150 }}>Estado</TableCell>
								<TableCell sx={{ ...headSx, width: 48 }} />
							</TableRow>
						</TableHead>
						<TableBody>
							{entryOrders.length === 0 && (
								<SheetGridEmptyRow colSpan={8}>
									Sin órdenes de ingreso registradas para este proveedor.
								</SheetGridEmptyRow>
							)}
							{entryOrders.map((order, index) => (
								<TableRow
									key={order.id}
									hover
									onClick={() => navigate(`/entry-orders?orderId=${order.id}`)}
									sx={{ cursor: 'pointer', bgcolor: index % 2 === 1 ? zebraBg : undefined }}
								>
									<TableCell sx={indexSx}>{index + 1}</TableCell>
									<TableCell sx={textCellSx}>
										<Typography sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'support', color: 'primary.main' }}>
											{order.code}
										</Typography>
									</TableCell>
									<TableCell sx={textCellSx}>{formatDate(order.purchase_date)}</TableCell>
									<TableCell sx={{ ...textCellSx, fontWeight: 600 }}>
										{order.farm?.name ?? EMPTY_PARTNER_VALUE}
									</TableCell>
									<TableCell sx={{ ...textCellSx, color: order.batch?.name || order.batch_name ? undefined : 'text.disabled' }}>
										{order.batch?.name ?? order.batch_name ?? EMPTY_PARTNER_VALUE}
									</TableCell>
									<TableCell sx={textCellSx} align="right">{order.head_count ?? 0}</TableCell>
									<TableCell sx={textCellSx}>
										<Chip label={order.status_label} size="small" variant="outlined" sx={{ height: 20, fontSize: 'min', fontWeight: 600 }} />
									</TableCell>
									<SheetGridStatusCell>
										<FuseSvgIcon size={16} color="action">heroicons-outline:chevron-right</FuseSvgIcon>
									</SheetGridStatusCell>
								</TableRow>
							))}
						</TableBody>
					</SheetGrid>
				</PartnerSection>
			)}

			{(isLivestockCustomer || exitOrders.length > 0) && (
				<PartnerSection title="Órdenes de egreso (Ventas de hacienda)">
					<SheetGrid minWidth={840} maxHeight={420}>
						<TableHead>
							<TableRow>
								<TableCell sx={indexSx}>#</TableCell>
								<TableCell sx={{ ...headSx, width: 130 }}>Orden</TableCell>
								<TableCell sx={{ ...headSx, width: 110 }}>Fecha salida</TableCell>
								<TableCell sx={{ ...headSx, width: 90 }} align="right">Cabezas</TableCell>
								<TableCell sx={{ ...headSx, width: 120 }} align="right">Kilos</TableCell>
								<TableCell sx={{ ...headSx, width: 140 }} align="right">Importe</TableCell>
								<TableCell sx={{ ...headSx, width: 150 }}>Estado</TableCell>
								<TableCell sx={{ ...headSx, width: 48 }} />
							</TableRow>
						</TableHead>
						<TableBody>
							{exitOrders.length === 0 && (
								<SheetGridEmptyRow colSpan={8}>
									Sin órdenes de egreso registradas para este cliente.
								</SheetGridEmptyRow>
							)}
							{exitOrders.map((order, index) => (
								<TableRow
									key={order.id}
									hover
									onClick={() => navigate(`/exit-orders?orderId=${order.id}`)}
									sx={{ cursor: 'pointer', bgcolor: index % 2 === 1 ? zebraBg : undefined }}
								>
									<TableCell sx={indexSx}>{index + 1}</TableCell>
									<TableCell sx={textCellSx}>
										<Typography sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'support', color: 'primary.main' }}>
											{order.code}
										</Typography>
									</TableCell>
									<TableCell sx={textCellSx}>{formatDate(order.exit_date)}</TableCell>
									<TableCell sx={textCellSx} align="right">
										{order.exited_count || order.planned_head_count}
									</TableCell>
									<TableCell sx={{ ...textCellSx, color: order.total_weight_kg != null ? undefined : 'text.disabled' }} align="right">
										{order.total_weight_kg != null ? `${order.total_weight_kg.toLocaleString('es-AR')} kg` : EMPTY_PARTNER_VALUE}
									</TableCell>
									<TableCell sx={{ ...textCellSx, fontWeight: 600, color: order.total_amount != null ? undefined : 'text.disabled' }} align="right">
										{order.total_amount != null ? formatMoney(String(order.total_amount)) : EMPTY_PARTNER_VALUE}
									</TableCell>
									<TableCell sx={textCellSx}>
										<Chip label={order.status_label} size="small" variant="outlined" sx={{ height: 20, fontSize: 'min', fontWeight: 600 }} />
									</TableCell>
									<SheetGridStatusCell>
										<FuseSvgIcon size={16} color="action">heroicons-outline:chevron-right</FuseSvgIcon>
									</SheetGridStatusCell>
								</TableRow>
							))}
						</TableBody>
					</SheetGrid>
				</PartnerSection>
			)}
		</Box>
	);
}

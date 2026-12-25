import { Box, Button, Chip, CircularProgress, Stack, Typography } from '@mui/material';
import { FiscalDocument } from '@/core/fiscal/domain/entities/FiscalDocument';
import { formatDate, formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import type { EntryOrderSummary } from '@/features/entry-orders/types';
import type { ExitOrderSummary } from '@/features/exit-orders/types';

interface PartnerDrawerActivityTabProps {
	loading: boolean;
	fiscalDocuments: FiscalDocument[];
	entryOrders: EntryOrderSummary[];
	exitOrders: ExitOrderSummary[];
	onOpenDocument: (id: number) => void;
	onOpenEntryOrder: (id: number) => void;
	onOpenExitOrder: (id: number) => void;
	onOpenFullDetail: () => void;
}

/** Recent fiscal documents and livestock orders linked to the partner. */
export default function PartnerDrawerActivityTab({
	loading,
	fiscalDocuments,
	entryOrders,
	exitOrders,
	onOpenDocument,
	onOpenEntryOrder,
	onOpenExitOrder,
	onOpenFullDetail
}: PartnerDrawerActivityTabProps) {
	if (loading) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
				<CircularProgress size={24} />
			</Box>
		);
	}

	const hasAny = fiscalDocuments.length > 0 || entryOrders.length > 0 || exitOrders.length > 0;

	if (!hasAny) {
		return (
			<Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
				Todavía no hay comprobantes ni órdenes registradas con este cliente o proveedor.
			</Typography>
		);
	}

	return (
		<Stack spacing={2.5}>
			{fiscalDocuments.length > 0 && (
				<Box>
					<Typography sx={{ fontSize: 'support', fontWeight: 600, mb: 1 }}>
						Últimos comprobantes
					</Typography>
					<Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}>
						{fiscalDocuments.slice(0, 5).map((doc) => (
							<Box
								key={doc.id}
								onClick={() => onOpenDocument(doc.id)}
								sx={{
									py: 1.1,
									display: 'flex',
									justifyContent: 'space-between',
									alignItems: 'center',
									cursor: 'pointer',
									'&:hover': { bgcolor: 'action.hover' }
								}}
							>
								<Box sx={{ minWidth: 0 }}>
									<Typography sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'support', color: 'primary.main' }}>
										{doc.formattedNumber}
									</Typography>
									<Typography variant="caption" color="text.secondary">
										{formatDate(doc.issuedAt)} · {doc.linesCount} renglones
									</Typography>
								</Box>
								<Typography sx={{ fontWeight: 600, fontSize: 'support', ml: 1.5 }}>
									{doc.type.sign < 0 ? '−' : ''}{formatMoney(doc.totalAmount)}
								</Typography>
							</Box>
						))}
					</Stack>
				</Box>
			)}

			{entryOrders.length > 0 && (
				<Box>
					<Typography sx={{ fontSize: 'support', fontWeight: 600, mb: 1 }}>
						Órdenes de ingreso
					</Typography>
					<Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}>
						{entryOrders.slice(0, 4).map((order) => (
							<Box
								key={order.id}
								onClick={() => onOpenEntryOrder(order.id)}
								sx={{
									py: 1.1,
									display: 'flex',
									justifyContent: 'space-between',
									alignItems: 'center',
									cursor: 'pointer',
									'&:hover': { bgcolor: 'action.hover' }
								}}
							>
								<Box sx={{ minWidth: 0 }}>
									<Typography sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'support', color: 'primary.main' }}>
										{order.code}
									</Typography>
									<Typography variant="caption" color="text.secondary">
										{formatDate(order.purchase_date)} · {order.head_count ?? 0} cab.
									</Typography>
								</Box>
								<Chip label={order.status_label} size="small" variant="outlined" sx={{ height: 20, fontSize: 'min', fontWeight: 600 }} />
							</Box>
						))}
					</Stack>
				</Box>
			)}

			{exitOrders.length > 0 && (
				<Box>
					<Typography sx={{ fontSize: 'support', fontWeight: 600, mb: 1 }}>
						Órdenes de egreso
					</Typography>
					<Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}>
						{exitOrders.slice(0, 4).map((order) => (
							<Box
								key={order.id}
								onClick={() => onOpenExitOrder(order.id)}
								sx={{
									py: 1.1,
									display: 'flex',
									justifyContent: 'space-between',
									alignItems: 'center',
									cursor: 'pointer',
									'&:hover': { bgcolor: 'action.hover' }
								}}
							>
								<Box sx={{ minWidth: 0 }}>
									<Typography sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'support', color: 'primary.main' }}>
										{order.code}
									</Typography>
									<Typography variant="caption" color="text.secondary">
										{formatDate(order.exit_date)} · {order.exited_count || order.planned_head_count} cab.
									</Typography>
								</Box>
								<Chip label={order.status_label} size="small" variant="outlined" sx={{ height: 20, fontSize: 'min', fontWeight: 600 }} />
							</Box>
						))}
					</Stack>
				</Box>
			)}

			<Button
				variant="text"
				size="small"
				onClick={onOpenFullDetail}
				sx={{ alignSelf: 'flex-start', p: 0, textTransform: 'none', fontWeight: 600 }}
			>
				Ver historial completo en ficha →
			</Button>
		</Stack>
	);
}


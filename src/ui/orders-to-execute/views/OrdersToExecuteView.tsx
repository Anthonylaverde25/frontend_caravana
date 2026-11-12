import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Alert, Box, CircularProgress, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from '@/components/ViewLayout';
import { useEntryOrders } from '@/features/entry-orders/hooks/useEntryOrders';
import { useExitOrders } from '@/features/exit-orders/hooks/useExitOrders';
import { useTransferOrders } from '@/features/transfer-orders/hooks/useTransferOrders';
import { buildPendingOrders } from '../pendingOrders';
import PendingOrdersFilter, { PendingOrdersFilterValue } from '../components/PendingOrdersFilter';
import PendingOrdersTable from '../components/PendingOrdersTable';

/**
 * "Órdenes a ejecutar": the foreman's place of work. What the administration issued and the field
 * has to carry out (receive a purchase, load a sale, move animals), in one tray. Each row opens
 * the order where it is worked; deciding orders stays in their own screens.
 */
export const OrdersToExecuteView: React.FC = () => {
	const navigate = useNavigate();
	const entries = useEntryOrders();
	const exits = useExitOrders();
	const transfers = useTransferOrders();
	const [filter, setFilter] = useState<PendingOrdersFilterValue>('ALL');

	const rows = useMemo(
		() => buildPendingOrders(entries.data ?? [], exits.data ?? [], transfers.data ?? []),
		[entries.data, exits.data, transfers.data]
	);

	const counts = useMemo(
		() => ({
			ALL: rows.length,
			ENTRY: rows.filter((row) => row.kind === 'ENTRY').length,
			EXIT: rows.filter((row) => row.kind === 'EXIT').length,
			TRANSFER: rows.filter((row) => row.kind === 'TRANSFER').length
		}),
		[rows]
	);

	const visible = filter === 'ALL' ? rows : rows.filter((row) => row.kind === filter);
	const isLoading = entries.isLoading || exits.isLoading || transfers.isLoading;
	const failed = [entries, exits, transfers].some((query) => query.isError);

	return (
		<ViewLayout
			title="Órdenes a ejecutar"
			subtitle="Ingresos, egresos y traslados emitidos que esperan el trabajo de campo."
		>
			<Stack spacing={2}>
				<PendingOrdersFilter
					value={filter}
					onChange={setFilter}
					counts={counts}
				/>

				{failed && (
					<Alert
						severity="warning"
						sx={{ borderRadius: '6px', fontSize: '0.8rem', py: 0.5 }}
					>
						No se pudo cargar una parte de las órdenes; lo que ves puede estar incompleto.
					</Alert>
				)}

				{isLoading ? (
					<Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
						<CircularProgress size={28} />
					</Box>
				) : visible.length === 0 ? (
					<Box sx={{ py: 8, textAlign: 'center' }}>
						<FuseSvgIcon
							size={36}
							color="disabled"
						>
							heroicons-outline:clipboard-document-check
						</FuseSvgIcon>
						<Typography
							variant="body1"
							sx={{ fontWeight: 700, mt: 1 }}
						>
							No hay órdenes pendientes
						</Typography>
						<Typography
							variant="body2"
							color="text.secondary"
						>
							Cuando administración emita un ingreso, un egreso o un traslado, aparece acá.
						</Typography>
					</Box>
				) : (
					<PendingOrdersTable
						rows={visible}
						onOpen={(row) => navigate(row.url)}
					/>
				)}
			</Stack>
		</ViewLayout>
	);
};

export default OrdersToExecuteView;

import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Alert, Box, CircularProgress, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from '@/components/ViewLayout';
import { useCompany } from '@/contexts/CompanyContext';
import { useBirthOrders } from '@/features/birth-orders/hooks/useBirthOrders';
import { useEntryOrders } from '@/features/entry-orders/hooks/useEntryOrders';
import { useExitOrders } from '@/features/exit-orders/hooks/useExitOrders';
import { useServiceOrders } from '@/features/gestation/hooks/useServiceOrders';
import { useTransferOrders } from '@/features/transfer-orders/hooks/useTransferOrders';
import { useWeaningOrders } from '@/features/weaning-orders/hooks/useWeaningOrders';
import {
	buildPendingOrders,
	matchesAssigneeFilter,
	type PendingOrdersAssigneeFilter
} from '../pendingOrders';
import PendingOrdersAssigneeFilterBar from '../components/PendingOrdersAssigneeFilterBar';
import PendingOrdersFilter, { PendingOrdersFilterValue } from '../components/PendingOrdersFilter';
import PendingOrdersTable from '../components/PendingOrdersTable';

/**
 * "Órdenes a ejecutar": the foreman's place of work. What the administration issued and the field
 * has to carry out (receive a purchase, load a sale, move animals), in one tray. Each row opens
 * the order where it is worked; deciding orders stays in their own screens.
 */
export const OrdersToExecuteView: React.FC = () => {
	const navigate = useNavigate();
	const { activeEmployeeId } = useCompany();
	const entries = useEntryOrders();
	const exits = useExitOrders();
	const transfers = useTransferOrders();
	const births = useBirthOrders();
	const weanings = useWeaningOrders();
	const services = useServiceOrders();
	const [filter, setFilter] = useState<PendingOrdersFilterValue>('ALL');
	const [assigneeFilter, setAssigneeFilter] = useState<PendingOrdersAssigneeFilter>('ALL');

	const rows = useMemo(
		() =>
			buildPendingOrders({
				entries: entries.data ?? [],
				exits: exits.data ?? [],
				transfers: transfers.data ?? [],
				births: births.data ?? [],
				weanings: weanings.data ?? [],
				services: services.data ?? []
			}),
		[entries.data, exits.data, transfers.data, births.data, weanings.data, services.data]
	);

	const counts = useMemo(
		() => ({
			ALL: rows.length,
			ENTRY: rows.filter((row) => row.kind === 'ENTRY').length,
			EXIT: rows.filter((row) => row.kind === 'EXIT').length,
			TRANSFER: rows.filter((row) => row.kind === 'TRANSFER').length,
			SERVICE: rows.filter((row) => row.kind === 'SERVICE').length,
			BIRTH: rows.filter((row) => row.kind === 'BIRTH').length,
			WEANING: rows.filter((row) => row.kind === 'WEANING').length
		}),
		[rows]
	);

	const kindFiltered = useMemo(
		() => (filter === 'ALL' ? rows : rows.filter((row) => row.kind === filter)),
		[rows, filter]
	);

	const assigneeCounts = useMemo(
		() => ({
			all: kindFiltered.length,
			mine:
				activeEmployeeId === null
					? 0
					: kindFiltered.filter((row) => row.assignee?.id === activeEmployeeId).length,
			unassigned: kindFiltered.filter((row) => row.assignee === null).length
		}),
		[kindFiltered, activeEmployeeId]
	);

	const visible = useMemo(
		() => kindFiltered.filter((row) => matchesAssigneeFilter(row, assigneeFilter, activeEmployeeId)),
		[kindFiltered, assigneeFilter, activeEmployeeId]
	);
	const queries = [entries, exits, transfers, births, weanings, services];
	const isLoading = queries.some((query) => query.isLoading);
	const failed = queries.some((query) => query.isError);

	return (
		<ViewLayout
			title="Órdenes a ejecutar"
			subtitle="Ingresos, egresos, traslados, servicios, pariciones y destetes emitidos que esperan trabajo de campo."
		>
			<Stack spacing={2}>
				<Box
					sx={{
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
						gap: 1.5,
						flexWrap: 'wrap'
					}}
				>
					<PendingOrdersFilter
						value={filter}
						onChange={setFilter}
						counts={counts}
					/>
					<PendingOrdersAssigneeFilterBar
						value={assigneeFilter}
						onChange={setAssigneeFilter}
						activeEmployeeId={activeEmployeeId}
						counts={assigneeCounts}
					/>
				</Box>

				{failed && (
					<Alert
						severity="warning"
						sx={{ borderRadius: '6px', fontSize: 'support', py: 0.5 }}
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
							sx={{ fontWeight: 600, mt: 1 }}
						>
							No hay órdenes pendientes
						</Typography>
						<Typography
							variant="body2"
							color="text.secondary"
						>
							Cuando se emita una orden de ingreso, egreso, traslado, servicio, parición o destete, aparece acá.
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

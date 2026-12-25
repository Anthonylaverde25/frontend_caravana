import { Box, Chip, InputAdornment, Stack, TextField } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ListingLayoutToggle from '@/components/data-table/ListingLayoutToggle';
import SegmentedFilter from '@/components/data-table/SegmentedFilter';
import SlimKpiStrip from '@/components/data-table/SlimKpiStrip';
import type { BirthOrderWithRoll } from '@/features/birth-orders/types';
import { TRANSFER_ORDER_STATUS_LABELS, type TransferOrderStatus } from '@/features/transfer-orders/types';
import type { TransferOrderStatusFilterValue } from '@/ui/transfer-orders/components/TransferOrdersStatusFilter';
import type { useBirthOrderFilters } from '../useBirthOrderFilters';
import BirthOrdersTable from './BirthOrdersTable';
import type { BirthOrderRowHandlers } from './BirthOrderRowActions';
import { birthOrdersKpis } from './birthOrdersTableModel';

interface BirthOrdersTablePanelProps extends BirthOrderRowHandlers {
	orders: BirthOrderWithRoll[];
	filtersState: ReturnType<typeof useBirthOrderFilters>;
}

const STATUSES = Object.keys(TRANSFER_ORDER_STATUS_LABELS) as TransferOrderStatus[];

/** Órdenes de parición as a table: figures, one line of filters and the orders, each opening to its females. */
export default function BirthOrdersTablePanel({ orders, filtersState, ...handlers }: BirthOrdersTablePanelProps) {
	const { search, status, overdueOnly, counts, visible } = filtersState;

	return (
		<Stack
			component="main"
			spacing={1.75}
		>
			<SlimKpiStrip
				ariaLabel="Resumen"
				items={birthOrdersKpis(orders, filtersState.toggleOverdue)}
			/>
			<Stack
				direction="row"
				spacing={1.5}
				useFlexGap
				sx={{ flexWrap: 'wrap', alignItems: 'center' }}
			>
				<TextField
					size="small"
					placeholder="Buscar orden, lote o responsable"
					value={search}
					onChange={(event) => filtersState.setSearch(event.target.value)}
					sx={{ width: { xs: '100%', sm: 290 } }}
					slotProps={{
						htmlInput: { 'aria-label': 'Buscar orden, lote o responsable' },
						input: {
							startAdornment: (
								<InputAdornment position="start">
									<FuseSvgIcon size={18}>heroicons-outline:magnifying-glass</FuseSvgIcon>
								</InputAdornment>
							)
						}
					}}
				/>
				<SegmentedFilter<TransferOrderStatusFilterValue>
					ariaLabel="Filtrar por estado"
					value={status}
					onChange={filtersState.setStatus}
					options={[
						{ value: 'ALL', label: 'Todas', count: counts.ALL },
						{ value: 'OPEN', label: 'Abiertas', count: counts.OPEN },
						// A state nobody is in offers nothing to filter.
						...STATUSES.filter((id) => counts[id] > 0 || id === status).map((id) => ({
							value: id,
							label: TRANSFER_ORDER_STATUS_LABELS[id],
							count: counts[id]
						}))
					]}
				/>
				{overdueOnly && (
					<Chip
						label="Con partos vencidos"
						onDelete={filtersState.toggleOverdue}
					/>
				)}
				<Box sx={{ ml: { md: 'auto' } }}>
					<ListingLayoutToggle listLabel="Tarjetas" />
				</Box>
			</Stack>
			<BirthOrdersTable
				orders={visible}
				totalOrders={orders.length}
				onResetFilters={filtersState.reset}
				{...handlers}
			/>
		</Stack>
	);
}

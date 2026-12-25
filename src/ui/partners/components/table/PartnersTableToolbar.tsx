import { Box, Button, InputAdornment, MenuItem, Stack, TextField } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ListingLayoutToggle from '@/components/data-table/ListingLayoutToggle';
import SegmentedFilter from '@/components/data-table/SegmentedFilter';
import type { PartnerGroupFilter } from '../PartnerGroupToggle';
import type { PartnerStatusFilter, usePartnerListFilters } from '../usePartnerListFilters';

interface PartnersTableToolbarProps {
	filtersState: ReturnType<typeof usePartnerListFilters>;
	/** The partners picked; with none, all the ones the filters leave. */
	selectedCount: number;
	onExport: () => void;
}

/** One line over the table: search, suppliers or customers with their counts, state, and what to export. */
export default function PartnersTableToolbar({ filtersState, selectedCount, onExport }: PartnersTableToolbarProps) {
	const { groupCounts } = filtersState;

	return (
		<Stack
			direction="row"
			spacing={1.5}
			useFlexGap
			sx={{ flexWrap: 'wrap', alignItems: 'center' }}
		>
			<TextField
				size="small"
				placeholder="Buscar por nombre, CUIT, contacto o RENSPA"
				value={filtersState.searchTerm}
				onChange={(event) => filtersState.setSearchTerm(event.target.value)}
				sx={{ width: { xs: '100%', sm: 360 } }}
				slotProps={{
					htmlInput: { 'aria-label': 'Buscar por nombre, CUIT, contacto o RENSPA' },
					input: {
						startAdornment: (
							<InputAdornment position="start">
								<FuseSvgIcon size={18}>heroicons-outline:magnifying-glass</FuseSvgIcon>
							</InputAdornment>
						)
					}
				}}
			/>
			<SegmentedFilter<PartnerGroupFilter>
				ariaLabel="Proveedores o clientes"
				value={filtersState.selectedGroup}
				onChange={filtersState.setSelectedGroup}
				options={[
					{ value: 'ALL', label: 'Todos', count: groupCounts.ALL },
					{ value: 'supplier', label: 'Proveedores', count: groupCounts.supplier },
					{ value: 'customer', label: 'Clientes', count: groupCounts.customer }
				]}
			/>
			<TextField
				select
				size="small"
				value={filtersState.selectedStatus}
				onChange={(event) => filtersState.setSelectedStatus(event.target.value as PartnerStatusFilter)}
				sx={{
					minWidth: 170,
					'& .MuiSelect-select': { fontSize: 'support', fontWeight: 500 },
					'& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' }
				}}
				slotProps={{ htmlInput: { 'aria-label': 'Estado' } }}
			>
				<MenuItem value="ALL">Todos los estados</MenuItem>
				<MenuItem value="ACTIVE">Activos</MenuItem>
				<MenuItem value="INACTIVE">Inactivos</MenuItem>
			</TextField>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, ml: { md: 'auto' } }}>
				<Button
					variant="text"
					startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrow-down-tray</FuseSvgIcon>}
					onClick={onExport}
					sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}
				>
					{selectedCount > 0 ? `Exportar ${selectedCount}` : 'Exportar'}
				</Button>
				<ListingLayoutToggle listLabel="Tarjetas" />
			</Box>
		</Stack>
	);
}

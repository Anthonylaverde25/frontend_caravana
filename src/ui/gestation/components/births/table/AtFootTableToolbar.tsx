import { Box, InputAdornment, MenuItem, Stack, TextField } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ListingLayoutToggle from '@/components/data-table/ListingLayoutToggle';
import SegmentedFilter from '@/components/data-table/SegmentedFilter';
import type { BirthsFilterBarProps } from '../BirthsFilterBar';
import type { SexFilter } from '../birthsTypes';
import type { AtFootGrouping } from './atFootTableModel';

interface AtFootTableToolbarProps extends BirthsFilterBarProps {
	grouping: AtFootGrouping;
	onGroupingChange: (grouping: AtFootGrouping) => void;
}

const selectSx = {
	minWidth: 150,
	'& .MuiSelect-select': { fontSize: 'support', fontWeight: 500 },
	'& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' }
} as const;

/** One line over the table: search, with or without order, batch, sex, and how the rows are grouped. */
export default function AtFootTableToolbar({ grouping, onGroupingChange, ...filters }: AtFootTableToolbarProps) {
	const { commitmentCounts, batchOptions } = filters;

	return (
		<Stack
			direction="row"
			spacing={1.5}
			useFlexGap
			sx={{ flexWrap: 'wrap', alignItems: 'center' }}
		>
			<TextField
				size="small"
				placeholder="Buscar cría o madre"
				value={filters.searchQuery}
				onChange={(event) => filters.onSearchChange(event.target.value)}
				sx={{ width: { xs: '100%', sm: 220 } }}
				slotProps={{
					htmlInput: { 'aria-label': 'Buscar cría o madre' },
					input: {
						startAdornment: (
							<InputAdornment position="start">
								<FuseSvgIcon size={18}>heroicons-outline:magnifying-glass</FuseSvgIcon>
							</InputAdornment>
						)
					}
				}}
			/>
			<SegmentedFilter
				ariaLabel="Filtrar por orden de destete"
				value={filters.commitment}
				onChange={filters.onCommitmentChange}
				options={[
					{ value: 'all', label: 'Todas', count: commitmentCounts.all },
					{ value: 'free', label: 'Sin orden', count: commitmentCounts.free },
					{ value: 'weaning', label: 'En orden', count: commitmentCounts.weaning }
				]}
			/>
			<TextField
				select
				size="small"
				value={filters.batchKey}
				onChange={(event) => filters.onBatchChange(event.target.value)}
				sx={selectSx}
				slotProps={{ htmlInput: { 'aria-label': 'Lote' } }}
			>
				<MenuItem value="all">Todos los lotes</MenuItem>
				{batchOptions.map((option) => (
					<MenuItem
						key={option.key}
						value={option.key}
					>
						{`${option.name} (${option.count})`}
					</MenuItem>
				))}
			</TextField>
			<TextField
				select
				size="small"
				value={filters.sex}
				onChange={(event) => filters.onSexChange(event.target.value as SexFilter)}
				sx={selectSx}
				slotProps={{ htmlInput: { 'aria-label': 'Sexo' } }}
			>
				<MenuItem value="ALL">Los dos sexos</MenuItem>
				<MenuItem value="M">Machos</MenuItem>
				<MenuItem value="H">Hembras</MenuItem>
			</TextField>
			<TextField
				select
				size="small"
				value={grouping}
				onChange={(event) => onGroupingChange(event.target.value as AtFootGrouping)}
				sx={{ ...selectSx, ml: { md: 'auto' } }}
				slotProps={{ htmlInput: { 'aria-label': 'Agrupar' } }}
			>
				<MenuItem value="none">Sin agrupar</MenuItem>
				<MenuItem value="batch">Agrupar por lote</MenuItem>
				<MenuItem value="order">Agrupar por orden</MenuItem>
			</TextField>
			<Box sx={{ flexShrink: 0 }}>
				<ListingLayoutToggle listLabel="Tarjetas" />
			</Box>
		</Stack>
	);
}

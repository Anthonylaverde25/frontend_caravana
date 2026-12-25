import { Button, InputAdornment, MenuItem, Stack, TextField } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import SegmentedFilter from '@/components/data-table/SegmentedFilter';
import type { useBatchFilters } from 'src/ui/batches/components/filters/useBatchFilters';
import BatchPaddockFilter from '@/ui/paddocks/components/shared/BatchPaddockFilter';

interface HerdBatchTableToolbarProps {
	filtersState: ReturnType<typeof useBatchFilters>;
	totalBatches: number;
}

type HerdStateFilter = 'ALL' | 'IN_SERVICE' | 'ACTIVE' | 'INACTIVE';

const STATE_OPTIONS: { value: HerdStateFilter; label: string }[] = [
	{ value: 'ALL', label: 'Todos los estados' },
	{ value: 'IN_SERVICE', label: 'En servicio' },
	{ value: 'ACTIVE', label: 'Activos' },
	{ value: 'INACTIVE', label: 'Inactivos' }
];

const selectSx = {
	minWidth: 170,
	'& .MuiSelect-select': { fontSize: 'support', fontWeight: 500 },
	'& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' }
} as const;

/** One line over the table: search, activity with its counts, paddock, type of batch and state. */
export default function HerdBatchTableToolbar({ filtersState, totalBatches }: HerdBatchTableToolbarProps) {
	const { filters, activityOptions, batchTypeOptions, activeFiltersCount } = filtersState;
	const state: HerdStateFilter = filters.operationalStatus === 'IN_SERVICE' ? 'IN_SERVICE' : filters.lifecycleStatus;
	const setState = (next: HerdStateFilter) => {
		filtersState.setOperationalStatus(next === 'IN_SERVICE' ? 'IN_SERVICE' : 'ALL');
		filtersState.setLifecycleStatus(next === 'IN_SERVICE' ? 'ALL' : next);
	};

	return (
		<Stack
			direction="row"
			spacing={1.5}
			useFlexGap
			sx={{ flexWrap: 'wrap', alignItems: 'center' }}
		>
			<TextField
				size="small"
				placeholder="Buscar lote"
				value={filters.search}
				onChange={(event) => filtersState.setSearch(event.target.value)}
				sx={{ width: { xs: '100%', sm: 260 } }}
				slotProps={{
					htmlInput: { 'aria-label': 'Buscar lote' },
					input: {
						startAdornment: (
							<InputAdornment position="start">
								<FuseSvgIcon size={18}>heroicons-outline:magnifying-glass</FuseSvgIcon>
							</InputAdornment>
						)
					}
				}}
			/>
			<SegmentedFilter<string>
				ariaLabel="Filtrar por actividad"
				value={String(filters.activityId)}
				onChange={(value) => filtersState.setActivityId(value === 'ALL' ? 'ALL' : Number(value))}
				options={[
					{ value: 'ALL', label: 'Todas', count: totalBatches },
					...activityOptions
						.filter((option) => option.count > 0)
						.map((option) => ({ value: String(option.id), label: option.name, count: option.count }))
				]}
			/>
			<BatchPaddockFilter
				value={filters.paddockId}
				options={filtersState.paddockOptions}
				onChange={filtersState.setPaddockId}
			/>
			<TextField
				select
				size="small"
				value={String(filters.batchTypeId)}
				onChange={(event) =>
					filtersState.setBatchTypeId(event.target.value === 'ALL' ? 'ALL' : Number(event.target.value))
				}
				sx={selectSx}
				slotProps={{ htmlInput: { 'aria-label': 'Tipo de lote' } }}
			>
				<MenuItem value="ALL">Todos los tipos</MenuItem>
				{batchTypeOptions
					.filter((option) => option.count > 0 || option.id === filters.batchTypeId)
					.map((option) => (
						<MenuItem
							key={option.id}
							value={String(option.id)}
						>
							{`${option.name} (${option.count})`}
						</MenuItem>
					))}
			</TextField>
			<TextField
				select
				size="small"
				value={state}
				onChange={(event) => setState(event.target.value as HerdStateFilter)}
				sx={selectSx}
				slotProps={{ htmlInput: { 'aria-label': 'Estado del lote' } }}
			>
				{STATE_OPTIONS.map((option) => (
					<MenuItem
						key={option.value}
						value={option.value}
					>
						{option.label}
					</MenuItem>
				))}
			</TextField>
			{activeFiltersCount > 0 && (
				<Button
					variant="text"
					onClick={filtersState.resetFilters}
					sx={{ fontWeight: 600 }}
				>
					{`Limpiar filtros (${activeFiltersCount})`}
				</Button>
			)}
		</Stack>
	);
}

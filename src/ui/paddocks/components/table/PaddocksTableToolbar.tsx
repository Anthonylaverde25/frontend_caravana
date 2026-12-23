import { InputAdornment, Stack, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import PaddockEnvironmentFilter from './PaddockEnvironmentFilter';
import type { PaddockEnvironmentFilterValue, PaddockStateFilter } from './paddockTableModel';

const FILTERS: { value: PaddockStateFilter; label: string }[] = [
	{ value: 'ALL', label: 'Todos' },
	{ value: 'OCCUPIED', label: 'Ocupados' },
	{ value: 'FREE', label: 'Libres' }
];

interface PaddocksTableToolbarProps {
	search: string;
	onSearch: (value: string) => void;
	state: PaddockStateFilter;
	onState: (value: PaddockStateFilter) => void;
	counts: Record<PaddockStateFilter, number>;
	environment: PaddockEnvironmentFilterValue;
	onEnvironment: (value: PaddockEnvironmentFilterValue) => void;
}

/** Search by paddock, batch, forage or kind of land, the state filter with its counts, and the kind of land. */
export default function PaddocksTableToolbar(props: PaddocksTableToolbarProps) {
	const { search, onSearch, state, onState, counts, environment, onEnvironment } = props;

	return (
		<Stack
			direction={{ xs: 'column', sm: 'row' }}
			spacing={1.5}
			alignItems={{ sm: 'center' }}
		>
			<TextField
				size="small"
				placeholder="Buscar potrero, lote, forraje o ambiente"
				value={search}
				onChange={(event) => onSearch(event.target.value)}
				sx={{ minWidth: { xs: '100%', sm: 320 } }}
				slotProps={{
					htmlInput: { 'aria-label': 'Buscar potrero, lote, forraje o ambiente' },
					input: {
						startAdornment: (
							<InputAdornment position="start">
								<FuseSvgIcon size={18}>heroicons-outline:magnifying-glass</FuseSvgIcon>
							</InputAdornment>
						)
					}
				}}
			/>
			<ToggleButtonGroup
				size="small"
				exclusive
				value={state}
				onChange={(_, value: PaddockStateFilter | null) => value && onState(value)}
				aria-label="Filtrar por estado"
				sx={{ '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600, px: 1.5 } }}
			>
				{FILTERS.map((filter) => (
					<ToggleButton
						key={filter.value}
						value={filter.value}
					>
						{`${filter.label} ${counts[filter.value]}`}
					</ToggleButton>
				))}
			</ToggleButtonGroup>
			<PaddockEnvironmentFilter
				value={environment}
				onChange={onEnvironment}
			/>
		</Stack>
	);
}

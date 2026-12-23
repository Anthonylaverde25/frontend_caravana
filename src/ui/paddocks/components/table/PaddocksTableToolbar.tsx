import { InputAdornment, Stack, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { PaddockStateFilter } from './paddockTableModel';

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
}

/** Search by paddock or batch, and the state filter with its counts. */
export default function PaddocksTableToolbar({ search, onSearch, state, onState, counts }: PaddocksTableToolbarProps) {
	return (
		<Stack
			direction={{ xs: 'column', sm: 'row' }}
			spacing={1.5}
			alignItems={{ sm: 'center' }}
		>
			<TextField
				size="small"
				placeholder="Buscar potrero, lote o forraje"
				value={search}
				onChange={(event) => onSearch(event.target.value)}
				sx={{ minWidth: { xs: '100%', sm: 280 } }}
				slotProps={{
					htmlInput: { 'aria-label': 'Buscar potrero, lote o forraje' },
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
		</Stack>
	);
}

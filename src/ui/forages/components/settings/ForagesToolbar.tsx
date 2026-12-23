import { InputAdornment, Stack, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ForageLifeCycle } from '@/core/forages/domain/entities/Forage';

export type LifeCycleFilter = 'ALL' | ForageLifeCycle;

const FILTERS: { value: LifeCycleFilter; label: string }[] = [
	{ value: 'ALL', label: 'Todos' },
	{ value: 'ANNUAL', label: 'Anuales' },
	{ value: 'PERENNIAL', label: 'Perennes' }
];

interface ForagesToolbarProps {
	search: string;
	onSearch: (value: string) => void;
	lifeCycle: LifeCycleFilter;
	onLifeCycle: (value: LifeCycleFilter) => void;
}

/** Search by name and the annual / perennial filter. */
export default function ForagesToolbar({ search, onSearch, lifeCycle, onLifeCycle }: ForagesToolbarProps) {
	return (
		<Stack
			direction={{ xs: 'column', sm: 'row' }}
			spacing={1.5}
			alignItems={{ sm: 'center' }}
		>
			<TextField
				size="small"
				placeholder="Buscar forraje"
				value={search}
				onChange={(event) => onSearch(event.target.value)}
				sx={{ minWidth: { xs: '100%', sm: 280 } }}
				slotProps={{
					htmlInput: { 'aria-label': 'Buscar forraje' },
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
				value={lifeCycle}
				onChange={(_, value: LifeCycleFilter | null) => value && onLifeCycle(value)}
				aria-label="Filtrar por duración"
				sx={{ '& .MuiToggleButton-root': { textTransform: 'none', fontWeight: 600, px: 1.5 } }}
			>
				{FILTERS.map(({ value, label }) => (
					<ToggleButton
						key={value}
						value={value}
					>
						{label}
					</ToggleButton>
				))}
			</ToggleButtonGroup>
		</Stack>
	);
}

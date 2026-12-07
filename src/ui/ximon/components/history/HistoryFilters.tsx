import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { HistoryFilter } from '../../hooks/useConversationHistory';

interface HistoryFiltersProps {
	search: string;
	filter: HistoryFilter;
	onSearchChange: (value: string) => void;
	onFilterChange: (filter: HistoryFilter) => void;
}

const toggleSx = { textTransform: 'none', fontSize: '0.8rem', fontWeight: 600, px: 2, py: 0.5 } as const;

/** Search box and active / archived toggle above the history list. */
export function HistoryFilters({ search, filter, onSearchChange, onFilterChange }: HistoryFiltersProps) {
	return (
		<Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
			<TextField
				variant="filled"
				hiddenLabel
				size="small"
				placeholder="Buscar por título…"
				value={search}
				onChange={(event) => onSearchChange(event.target.value)}
				inputProps={{ 'aria-label': 'Buscar en el historial' }}
				sx={{
					flex: '1 1 280px',
					maxWidth: 440,
					'& .MuiFilledInput-root': { bgcolor: 'action.hover', borderRadius: '6px', fontSize: '0.85rem' }
				}}
				slotProps={{
					input: {
						disableUnderline: true,
						startAdornment: (
							<InputAdornment position="start">
								<FuseSvgIcon
									size={16}
									sx={{ color: 'text.secondary' }}
								>
									heroicons-outline:magnifying-glass
								</FuseSvgIcon>
							</InputAdornment>
						)
					}
				}}
			/>
			<ToggleButtonGroup
				exclusive
				size="small"
				value={filter}
				aria-label="Estado de las conversaciones"
				onChange={(_, value: HistoryFilter | null) => {
					if (value) onFilterChange(value);
				}}
			>
				<ToggleButton
					value="active"
					sx={toggleSx}
				>
					Activas
				</ToggleButton>
				<ToggleButton
					value="archived"
					sx={toggleSx}
				>
					Archivadas
				</ToggleButton>
			</ToggleButtonGroup>
		</Box>
	);
}

export default HistoryFilters;

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface ConversationHistoryHeaderProps {
	search: string;
	filter: 'active' | 'archived';
	onSearchChange: (value: string) => void;
	onFilterChange: (filter: 'active' | 'archived') => void;
	onClose: () => void;
}

/** Header, search box, and active/archived toggle for ConversationHistoryPopover. */
export function ConversationHistoryHeader({
	search,
	filter,
	onSearchChange,
	onFilterChange,
	onClose
}: ConversationHistoryHeaderProps) {
	return (
		<>
			<Box
				sx={{
					px: 2,
					py: 1.5,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					borderBottom: 1,
					borderColor: 'divider'
				}}
			>
				<Typography sx={{ fontSize: '0.95rem', fontWeight: 600, color: 'text.primary' }}>
					Historial de conversaciones
				</Typography>
				<IconButton
					size="small"
					onClick={onClose}
					sx={{ color: 'primary.main' }}
					aria-label="Cerrar historial"
				>
					<FuseSvgIcon size={18}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			<Box
				sx={{
					p: 1.5,
					display: 'flex',
					flexDirection: 'column',
					gap: 1.25,
					borderBottom: 1,
					borderColor: 'divider',
					bgcolor: 'background.default'
				}}
			>
				<TextField
					fullWidth
					size="small"
					variant="filled"
					hiddenLabel
					placeholder="Buscar por título…"
					value={search}
					onChange={(event) => onSearchChange(event.target.value)}
					sx={{
						'& .MuiFilledInput-root': {
							bgcolor: 'action.hover',
							borderRadius: '6px',
							fontSize: '0.82rem'
						}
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
					fullWidth
					value={filter}
					onChange={(_, value: 'active' | 'archived' | null) => {
						if (value) onFilterChange(value);
					}}
				>
					<ToggleButton
						value="active"
						sx={{ textTransform: 'none', fontSize: '0.78rem', fontWeight: 600, py: 0.4 }}
					>
						Activas
					</ToggleButton>
					<ToggleButton
						value="archived"
						sx={{ textTransform: 'none', fontSize: '0.78rem', fontWeight: 600, py: 0.4 }}
					>
						Archivadas
					</ToggleButton>
				</ToggleButtonGroup>
			</Box>
		</>
	);
}

export default ConversationHistoryHeader;

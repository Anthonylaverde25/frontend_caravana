import {
	Box,
	Button,
	FormControlLabel,
	IconButton,
	InputAdornment,
	Paper,
	Stack,
	Switch,
	TextField,
	Tooltip,
	Typography,
	alpha,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { PedigreeFilterRisk } from './usePedigreeData';

export type FilterStatus = PedigreeFilterRisk;

interface PedigreeFilterBarProps {
	searchTerm: string;
	onSearchChange: (value: string) => void;
	filterStatus: FilterStatus;
	onFilterChange: (status: FilterStatus) => void;
	inHerdOnly: boolean;
	onToggleInHerdOnly: (next: boolean) => void;
	totalRecordsCount: number;
	onSelectAllCritical: () => void;
	onSelectAllHighAndCritical: () => void;
	isDark: boolean;
}

const FILTER_ITEMS: { id: FilterStatus; label: string }[] = [
	{ id: 'ALL', label: 'Todos' },
	{ id: 'CRITICAL', label: 'Crítico' },
	{ id: 'HIGH', label: 'Alto' },
	{ id: 'MODERATE', label: 'Moderado' },
	{ id: 'NONE', label: 'Exogamia' },
	{ id: 'PENDING_PATERNITY', label: 'Pat. Pendiente' },
	{ id: 'UNKNOWN', label: 'Sin datos' },
];

export default function PedigreeFilterBar({
	searchTerm,
	onSearchChange,
	filterStatus,
	onFilterChange,
	inHerdOnly,
	onToggleInHerdOnly,
	totalRecordsCount,
	onSelectAllCritical,
	onSelectAllHighAndCritical,
	isDark,
}: PedigreeFilterBarProps) {
	const active = isDark ? '#60a5fa' : '#0a6ed1';

	return (
		<Paper
			elevation={0}
			sx={{
				p: 2,
				mb: 2,
				borderRadius: '8px',
				border: '1px solid',
				borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0',
				bgcolor: isDark ? '#1e293b' : '#ffffff',
				boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
			}}
		>
			<Stack
				direction={{ xs: 'column', lg: 'row' }}
				justifyContent="space-between"
				alignItems={{ xs: 'stretch', lg: 'center' }}
				spacing={1.5}
			>
				<TextField
					size="small"
					placeholder="Buscar por caravana o cría sin etiqueta..."
					value={searchTerm}
					onChange={(e) => onSearchChange(e.target.value)}
					sx={{
						flexGrow: 1,
						maxWidth: { lg: 320 },
						'& .MuiOutlinedInput-root': { borderRadius: '6px', fontSize: '0.85rem' },
					}}
					InputProps={{
						startAdornment: (
							<InputAdornment position="start">
								<FuseSvgIcon size={18} color="action">heroicons-outline:magnifying-glass</FuseSvgIcon>
							</InputAdornment>
						),
					}}
				/>

				<Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap alignItems="center">
					<Box
						sx={{
							display: 'inline-flex',
							alignItems: 'center',
							flexWrap: 'wrap',
							gap: 0.25,
							p: 0.25,
							borderRadius: '8px',
							border: '1px solid',
							borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0',
							bgcolor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#f8fafc',
						}}
					>
						{FILTER_ITEMS.map((item) => {
							const isSelected = filterStatus === item.id;
							return (
								<Button
									key={item.id}
									size="small"
									onClick={() => onFilterChange(item.id)}
									sx={{
										minWidth: 0,
										px: 1.15,
										height: 26,
										borderRadius: '6px',
										fontSize: '0.72rem',
										fontWeight: isSelected ? 600 : 500,
										textTransform: 'none',
										lineHeight: 1.2,
										color: isSelected ? active : isDark ? '#94a3b8' : '#64748b',
										bgcolor: isSelected ? alpha(active, 0.12) : 'transparent',
									}}
								>
									{item.id === 'ALL' ? `Todos (${totalRecordsCount})` : item.label}
								</Button>
							);
						})}
					</Box>

					<FormControlLabel
						control={
							<Switch
								size="small"
								checked={inHerdOnly}
								onChange={(e) => onToggleInHerdOnly(e.target.checked)}
							/>
						}
						label={<Typography variant="caption" sx={{ fontWeight: 600 }}>Solo en rodeo</Typography>}
						sx={{ mr: 0 }}
					/>

					<Tooltip title="Seleccionar críticos (>12.5%)" arrow>
						<IconButton
							size="small"
							onClick={onSelectAllCritical}
							sx={{ color: isDark ? '#f87171' : '#dc2626' }}
						>
							<FuseSvgIcon size={18}>heroicons-outline:shield-exclamation</FuseSvgIcon>
						</IconButton>
					</Tooltip>

					<Tooltip title="Seleccionar altos y críticos (>6.25%)" arrow>
						<IconButton
							size="small"
							onClick={onSelectAllHighAndCritical}
							sx={{ color: isDark ? '#fb923c' : '#d97706' }}
						>
							<FuseSvgIcon size={18}>heroicons-outline:exclamation-triangle</FuseSvgIcon>
						</IconButton>
					</Tooltip>
				</Stack>
			</Stack>
		</Paper>
	);
}

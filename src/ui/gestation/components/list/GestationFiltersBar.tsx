import {
	Box,
	Button,
	Chip,
	FormControl,
	IconButton,
	InputAdornment,
	MenuItem,
	Select,
	Stack,
	TextField,
	Typography,
	useTheme
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type {
	GestationAlertFilter,
	GestationListFilters,
	GestationRiskFilter,
	GestationStageFilter
} from './gestationListUtils';

interface GestationFiltersBarProps {
	filters: GestationListFilters;
	activeFiltersCount: number;
	onSearchChange: (search: string) => void;
	onStageChange: (stage: GestationStageFilter) => void;
	onRiskChange: (risk: GestationRiskFilter) => void;
	onAlertFilterChange: (alertFilter: GestationAlertFilter) => void;
	onResetFilters: () => void;
	/** Over the table: search and selectors in one line, without the bar around them. */
	inline?: boolean;
}

const STAGE_OPTIONS: { id: GestationStageFilter; label: string }[] = [
	{ id: 'ALL', label: 'Todos los Estadios' },
	{ id: 'head', label: 'Cabeza (> 2m)' },
	{ id: 'body', label: 'Cuerpo (1-2m)' },
	{ id: 'tail', label: 'Cola (< 1m)' }
];

const RISK_OPTIONS: { id: GestationRiskFilter; label: string }[] = [
	{ id: 'ALL', label: 'Todos los Riesgos' },
	{ id: 'High', label: 'Alto Riesgo' },
	{ id: 'Medium', label: 'Riesgo Medio' },
	{ id: 'Low', label: 'Riesgo Bajo' }
];

const ALERT_OPTIONS: { id: GestationAlertFilter; label: string }[] = [
	{ id: 'ALL', label: 'Todos los Estados' },
	{ id: 'IMMINENT', label: 'Parto Próximo (≤ 45 d)' },
	{ id: 'OVERDUE', label: 'Con Parto Vencido' }
];

function FilterDropdown<T extends string>({
	value,
	options,
	icon,
	minWidth,
	controlBg,
	borderColor,
	onChange
}: {
	value: T;
	options: { id: T; label: string }[];
	icon: string;
	minWidth: number;
	controlBg: string;
	borderColor: string;
	onChange: (next: T) => void;
}) {
	return (
		<FormControl
			size="small"
			sx={{ minWidth, bgcolor: controlBg, borderRadius: '6px' }}
		>
			<Select
				value={value}
				onChange={(e) => onChange(e.target.value as T)}
				displayEmpty
				renderValue={(selected) => {
					const opt = options.find((o) => o.id === selected);
					const active = selected !== 'ALL';
					return (
						<Stack
							direction="row"
							spacing={1}
							alignItems="center"
						>
							<FuseSvgIcon
								size={16}
								sx={{ color: active ? 'primary.main' : 'text.secondary' }}
							>
								{icon}
							</FuseSvgIcon>
							<Typography
								variant="body2"
								sx={{
									fontSize: 'support',
									fontWeight: active ? 600 : 500,
									color: active ? 'primary.main' : 'text.primary'
								}}
							>
								{opt?.label ?? selected}
							</Typography>
						</Stack>
					);
				}}
				sx={{
					borderRadius: '6px',
					'& .MuiOutlinedInput-notchedOutline': { borderColor }
				}}
			>
				{options.map((opt) => (
					<MenuItem
						key={opt.id}
						value={opt.id}
					>
						<Typography
							variant="body2"
							sx={{ fontSize: 'support' }}
						>
							{opt.label}
						</Typography>
					</MenuItem>
				))}
			</Select>
		</FormControl>
	);
}

/**
 * Filter bar for GestationListView, matching the Herd BatchFiltersBar surface and tokens.
 */
export function GestationFiltersBar({
	filters,
	activeFiltersCount,
	onSearchChange,
	onStageChange,
	onRiskChange,
	onAlertFilterChange,
	onResetFilters,
	inline = false
}: GestationFiltersBarProps) {
	const theme = useTheme();
	const borderColor = theme.palette.divider;
	const controlBg = theme.palette.background.paper;

	return (
		<Box
			sx={
				inline
					? { display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }
					: { p: 2.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.default' }
			}
		>
			<Box sx={inline ? { width: { xs: '100%', sm: 'auto' } } : { mb: 2 }}>
				<TextField
					size="small"
					placeholder={
						inline
							? 'Buscar lote, caravana o categoría'
							: 'Buscar por nombre de lote, caravana (#identificación) o categoría...'
					}
					value={filters.search}
					onChange={(e) => onSearchChange(e.target.value)}
					InputProps={{
						startAdornment: (
							<InputAdornment position="start">
								<FuseSvgIcon
									size={18}
									sx={{ color: 'text.secondary' }}
								>
									heroicons-outline:magnifying-glass
								</FuseSvgIcon>
							</InputAdornment>
						),
						endAdornment: filters.search ? (
							<InputAdornment position="end">
								<IconButton
									size="small"
									onClick={() => onSearchChange('')}
									edge="end"
									aria-label="Limpiar búsqueda"
								>
									<FuseSvgIcon size={16}>heroicons-outline:x-mark</FuseSvgIcon>
								</IconButton>
							</InputAdornment>
						) : null
					}}
					sx={{
						width: { xs: '100%', md: inline ? 320 : 460 },
						bgcolor: controlBg,
						borderRadius: '6px',
						'& .MuiOutlinedInput-notchedOutline': { borderColor }
					}}
				/>
			</Box>

			<Stack
				direction={{ xs: 'column', sm: 'row' }}
				spacing={1.5}
				alignItems={{ xs: 'stretch', sm: 'center' }}
				flexWrap="wrap"
				useFlexGap
				sx={inline ? { width: { xs: '100%', sm: 'auto' } } : undefined}
			>
				<FilterDropdown
					value={filters.stage}
					options={STAGE_OPTIONS}
					icon="heroicons-outline:chart-pie"
					minWidth={195}
					controlBg={controlBg}
					borderColor={borderColor}
					onChange={onStageChange}
				/>
				<FilterDropdown
					value={filters.risk}
					options={RISK_OPTIONS}
					icon="heroicons-outline:shield-exclamation"
					minWidth={195}
					controlBg={controlBg}
					borderColor={borderColor}
					onChange={onRiskChange}
				/>
				<FilterDropdown
					value={filters.alertFilter}
					options={ALERT_OPTIONS}
					icon="heroicons-outline:clock"
					minWidth={210}
					controlBg={controlBg}
					borderColor={borderColor}
					onChange={onAlertFilterChange}
				/>

				{activeFiltersCount > 0 && (
					<Button
						size="small"
						variant="outlined"
						onClick={onResetFilters}
						startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrow-path</FuseSvgIcon>}
						sx={{
							borderRadius: '6px',
							textTransform: 'none',
							fontSize: 'support',
							fontWeight: 600,
							color: 'text.secondary',
							borderColor,
							bgcolor: controlBg,
							'&:hover': { bgcolor: 'action.hover', borderColor: 'text.secondary' }
						}}
					>
						<Stack
							direction="row"
							spacing={1}
							alignItems="center"
						>
							<span>Limpiar filtros</span>
							<Chip
								label={activeFiltersCount}
								size="small"
								color="primary"
								sx={{ height: 18, fontSize: 'min', fontWeight: 600 }}
							/>
						</Stack>
					</Button>
				)}
			</Stack>
		</Box>
	);
}

export default GestationFiltersBar;

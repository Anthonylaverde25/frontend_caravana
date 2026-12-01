import { useMemo, useState } from 'react';
import {
	Autocomplete,
	Box,
	Button,
	Paper,
	Stack,
	TextField,
	ToggleButton,
	ToggleButtonGroup,
	Tooltip,
	Typography,
	useTheme,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useCaravansSummary } from '@/features/caravans/hooks/useCaravansSummary';
import type { PedigreeAnimal } from '@/core/genetics';

export interface AnimalPickerOption {
	id: number;
	label: string;
	subtitle: string;
}

interface BracketToolbarProps {
	currentAnimal: PedigreeAnimal;
	orientation: 'horizontal' | 'vertical';
	onChangeOrientation: (next: 'horizontal' | 'vertical') => void;
	isFullscreen: boolean;
	onToggleFullscreen: () => void;
	onSelectCaravan: (id: number) => void;
	onOpenMatingAdvisor: () => void;
	onViewInGraph?: (caravanId: number) => void;
}

export default function BracketToolbar({
	currentAnimal,
	orientation,
	onChangeOrientation,
	isFullscreen,
	onToggleFullscreen,
	onSelectCaravan,
	onOpenMatingAdvisor,
	onViewInGraph,
}: BracketToolbarProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const [searchInput, setSearchInput] = useState('');

	const { data: summaryPage, isFetching } = useCaravansSummary({
		scope: 'all',
		search: searchInput,
		perPage: 25,
	});

	const currentOption: AnimalPickerOption = useMemo(
		() => ({
			id: currentAnimal.id,
			label: currentAnimal.identification ? `#${currentAnimal.identification}` : currentAnimal.label,
			subtitle: `${currentAnimal.category || 'Bovino'} (${currentAnimal.breed || 'Sin raza'}) [${currentAnimal.sex === 'M' ? 'Macho ♂' : 'Hembra ♀'}]`,
		}),
		[currentAnimal]
	);

	const options: AnimalPickerOption[] = useMemo(() => {
		const list = (summaryPage?.data ?? []).map((item) => ({
			id: item.id,
			label: item.identification ? `#${item.identification}` : item.label,
			subtitle: `${item.category || 'Bovino'} (${item.breed || 'Sin raza'}) [${item.sex === 'M' ? 'Macho ♂' : 'Hembra ♀'}]`,
		}));
		if (!list.some((opt) => opt.id === currentOption.id)) {
			list.unshift(currentOption);
		}
		return list;
	}, [summaryPage?.data, currentOption]);

	return (
		<Paper
			elevation={0}
			variant="outlined"
			sx={{
				p: 2,
				mb: 2.5,
				borderRadius: '6px',
				bgcolor: isDark ? 'rgba(255,255,255,0.02)' : '#f8fafc',
			}}
		>
			<Stack
				direction={{ xs: 'column', md: 'row' }}
				spacing={2}
				justifyContent="space-between"
				alignItems={{ xs: 'stretch', md: 'center' }}
			>
				<Box sx={{ flex: 1, minWidth: { xs: '100%', md: 340 } }}>
					<Typography
						variant="caption"
						sx={{
							fontWeight: 800,
							mb: 0.5,
							color: 'text.secondary',
							display: 'block',
							textTransform: 'uppercase',
							fontSize: '0.68rem',
							letterSpacing: '0.5px',
						}}
					>
						Seleccionar Animal a Evaluar
					</Typography>
					<Autocomplete
						size="small"
						loading={isFetching}
						options={options}
						value={currentOption}
						inputValue={searchInput}
						onInputChange={(_, val, reason) => {
							if (reason === 'input' || reason === 'clear') {
								setSearchInput(val);
							}
						}}
						onChange={(_, val) => {
							if (val) {
								onSelectCaravan(val.id);
								setSearchInput('');
							}
						}}
						isOptionEqualToValue={(opt, val) => opt.id === val.id}
						getOptionLabel={(option) => `${option.label} — ${option.subtitle}`}
						renderInput={(params) => (
							<TextField
								{...params}
								placeholder="Buscar caravana por número o cría sin etiqueta..."
							/>
						)}
					/>
				</Box>

				<Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
					<ToggleButtonGroup
						size="small"
						value={orientation}
						exclusive
						onChange={(_, next) => next && onChangeOrientation(next)}
						sx={{ height: 32 }}
					>
						<ToggleButton value="horizontal" sx={{ px: 1.2, fontWeight: 800, fontSize: '0.72rem', textTransform: 'none' }}>
							<FuseSvgIcon size={16} className="mr-1">heroicons-outline:arrows-right-left</FuseSvgIcon>
							Horizontal
						</ToggleButton>
						<ToggleButton value="vertical" sx={{ px: 1.2, fontWeight: 800, fontSize: '0.72rem', textTransform: 'none' }}>
							<FuseSvgIcon size={16} className="mr-1">heroicons-outline:arrows-up-down</FuseSvgIcon>
							Vertical
						</ToggleButton>
					</ToggleButtonGroup>

					<Tooltip title={isFullscreen ? 'Salir de pantalla completa (ESC)' : 'Ver árbol en pantalla completa'}>
						<Button
							variant="outlined"
							size="small"
							onClick={onToggleFullscreen}
							startIcon={<FuseSvgIcon size={16}>{isFullscreen ? 'heroicons-outline:arrows-pointing-in' : 'heroicons-outline:arrows-pointing-out'}</FuseSvgIcon>}
							sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '4px', height: 32 }}
						>
							{isFullscreen ? 'Salir' : 'Pantalla Completa'}
						</Button>
					</Tooltip>

					{onViewInGraph && (
						<Tooltip title="Ver en el explorador de grafos completo">
							<Button
								variant="outlined"
								size="small"
								startIcon={<FuseSvgIcon size={16}>heroicons-outline:share</FuseSvgIcon>}
								onClick={() => onViewInGraph(currentAnimal.id)}
								sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '4px', height: 32 }}
							>
								Grafo
							</Button>
						</Tooltip>
					)}

					<Button
						variant="contained"
						color="warning"
						size="small"
						startIcon={<FuseSvgIcon size={16}>heroicons-outline:sparkles</FuseSvgIcon>}
						onClick={onOpenMatingAdvisor}
						sx={{ textTransform: 'none', fontWeight: 800, borderRadius: '4px', boxShadow: 'none', height: 32 }}
					>
						Simular Cruza
					</Button>
				</Stack>
			</Stack>
		</Paper>
	);
}

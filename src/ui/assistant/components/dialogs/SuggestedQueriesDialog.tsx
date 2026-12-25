import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import {
	SUGGESTED_CATEGORIES,
	searchSuggestedQueries,
	type SuggestedQueryCategory
} from '../../data/suggestedQueriesCatalog';
import {
	ASSISTANT_SIMULATION_PRESETS,
	type AssistantSimulationPreset
} from '../../simulation/assistantSimulationPresets';
import SuggestedCategoryFilter from './SuggestedCategoryFilter';
import SuggestedQueryCard from './SuggestedQueryCard';

export interface SuggestedQueriesDialogProps {
	open: boolean;
	onClose: () => void;
	onPick: (prompt: string) => void;
	onSimulatePreset?: (preset: AssistantSimulationPreset) => void;
	disabled?: boolean;
}

/**
 * SuggestedQueriesDialog
 * Catalog modal showcasing high-impact business queries grouped by livestock domain.
 * Adheres to canonical modal tokens (PaperProps borderRadius 8px, boxShadow 1, filled inputs).
 */
export function SuggestedQueriesDialog({
	open,
	onClose,
	onPick,
	onSimulatePreset,
	disabled = false
}: SuggestedQueriesDialogProps) {
	const [searchTerm, setSearchTerm] = useState('');
	const [selectedCategory, setSelectedCategory] = useState<SuggestedQueryCategory>('all');

	const handleSelectQuery = (prompt: string) => {
		onPick(prompt);
		onClose();
	};

	const handleSimulatePresetKey = (presetKey: string) => {
		if (!onSimulatePreset) return;

		const preset = ASSISTANT_SIMULATION_PRESETS.find((p) => p.key === presetKey);

		if (preset) {
			onSimulatePreset(preset);
			onClose();
		}
	};

	// Category counts calculated dynamically based on search
	const categoryCounts = useMemo(() => {
		const counts: Record<SuggestedQueryCategory, number> = {
			all: 0,
			rodeo: 0,
			pesaje: 0,
			reproduccion: 0,
			sanidad: 0,
			nutricion: 0,
			stock: 0,
			operaciones: 0
		};

		SUGGESTED_CATEGORIES.forEach((cat) => {
			const matching = searchSuggestedQueries(searchTerm, cat.id);
			counts[cat.id] = matching.length;
		});

		return counts;
	}, [searchTerm]);

	const filteredQueries = useMemo(() => {
		return searchSuggestedQueries(searchTerm, selectedCategory);
	}, [searchTerm, selectedCategory]);

	return (
		<Dialog
			open={open}
			onClose={onClose}
			fullWidth
			maxWidth="md"
			PaperProps={{
				sx: {
					borderRadius: '8px',
					boxShadow: 1,
					bgcolor: 'background.paper',
					maxHeight: '90vh',
					display: 'flex',
					flexDirection: 'column'
				}
			}}
		>
			{/* Canonical Modal Header */}
			<Box
				sx={{
					p: 2,
					px: 3,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					borderBottom: 1,
					borderColor: 'divider',
					bgcolor: 'background.paper'
				}}
			>
				<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
					<FuseSvgIcon
						size={22}
						sx={{ color: 'primary.main' }}
					>
						lucide:sparkles
					</FuseSvgIcon>
					<Box>
						<Typography
							variant="h6"
							sx={{ fontSize: 'section', fontWeight: 600, color: 'text.primary', lineHeight: 1.2 }}
						>
							Consultas Sugeridas de Negocio
						</Typography>
						<Typography
							variant="caption"
							sx={{ color: 'text.secondary' }}
						>
							Preguntas estratégicas optimizadas para el modelo zootécnico y operativo de XIMON
						</Typography>
					</Box>
				</Box>

				<IconButton
					onClick={onClose}
					size="small"
					sx={{ color: 'text.secondary' }}
					aria-label="Cerrar catálogo"
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			{/* Search & Filter Bar */}
			<Box
				sx={{
					px: 3,
					pt: 2.5,
					pb: 1.5,
					borderBottom: 1,
					borderColor: 'divider',
					bgcolor: 'background.default',
					display: 'flex',
					flexDirection: 'column',
					gap: 1.5
				}}
			>
				<TextField
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
					placeholder="Buscar consultas (ej. tacto, peso, semen, insumos, mortandad, lote)..."
					variant="filled"
					size="small"
					fullWidth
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
						endAdornment: searchTerm ? (
							<InputAdornment position="end">
								<IconButton
									size="small"
									onClick={() => setSearchTerm('')}
									edge="end"
									aria-label="Limpiar búsqueda"
								>
									<FuseSvgIcon size={16}>heroicons-outline:x-mark</FuseSvgIcon>
								</IconButton>
							</InputAdornment>
						) : null
					}}
					sx={{
						'& .MuiFilledInput-root': {
							bgcolor: 'background.paper',
							borderRadius: '6px',
							border: 1,
							borderColor: 'divider',
							'&:hover': {
								borderColor: 'text.secondary'
							},
							'&.Mui-focused': {
								borderColor: 'primary.main',
								bgcolor: 'background.paper'
							}
						}
					}}
				/>

				<SuggestedCategoryFilter
					selectedCategory={selectedCategory}
					onSelectCategory={setSelectedCategory}
					counts={categoryCounts}
				/>
			</Box>

			{/* Query Cards Grid */}
			<DialogContent
				sx={{
					p: 3,
					bgcolor: 'background.default',
					flex: 1,
					overflowY: 'auto'
				}}
			>
				{filteredQueries.length > 0 ? (
					<Box
						sx={{
							display: 'grid',
							gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '1fr 1fr' },
							gap: 2
						}}
					>
						{filteredQueries.map((query) => (
							<SuggestedQueryCard
								key={query.id}
								query={query}
								onPick={handleSelectQuery}
								onSimulate={onSimulatePreset ? handleSimulatePresetKey : undefined}
								disabled={disabled}
							/>
						))}
					</Box>
				) : (
					<Box
						sx={{
							py: 8,
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'center',
							justifyContent: 'center',
							textAlign: 'center',
							gap: 1.5
						}}
					>
						<FuseSvgIcon
							size={42}
							sx={{ color: 'text.disabled' }}
						>
							heroicons-outline:magnifying-glass
						</FuseSvgIcon>
						<Typography sx={{ fontWeight: 600, color: 'text.primary' }}>
							No encontramos consultas que coincidan
						</Typography>
						<Typography
							variant="body2"
							sx={{ color: 'text.secondary', maxWidth: 380 }}
						>
							Probá buscando con otros términos como &quot;preñez&quot;, &quot;kardex&quot;,
							&quot;ganancia&quot; o seleccionando otra área.
						</Typography>
						<Button
							size="small"
							variant="outlined"
							onClick={() => {
								setSearchTerm('');
								setSelectedCategory('all');
							}}
							sx={{ mt: 1, borderRadius: '6px', textTransform: 'none' }}
						>
							Restablecer filtros
						</Button>
					</Box>
				)}
			</DialogContent>

			{/* Dialog Footer Actions */}
			<DialogActions
				sx={{
					p: 2,
					px: 3,
					borderTop: 1,
					borderColor: 'divider',
					bgcolor: 'background.paper',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between'
				}}
			>
				<Typography
					variant="caption"
					sx={{ color: 'text.secondary', fontWeight: 500 }}
				>
					Mostrando {filteredQueries.length} {filteredQueries.length === 1 ? 'consulta' : 'consultas'}{' '}
					sugeridas
				</Typography>

				<Button
					onClick={onClose}
					variant="outlined"
					size="small"
					sx={{ borderRadius: '6px', textTransform: 'none' }}
				>
					Cerrar
				</Button>
			</DialogActions>
		</Dialog>
	);
}

export default SuggestedQueriesDialog;

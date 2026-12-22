import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { SuggestedQuery, OutputVisualizationType } from '../../data/suggestedQueriesCatalog';

interface SuggestedQueryCardProps {
	query: SuggestedQuery;
	onPick: (prompt: string) => void;
	onSimulate?: (presetKey: string, question: string) => void;
	disabled?: boolean;
}

const OUTPUT_ICONS: Record<OutputVisualizationType, string> = {
	chart: 'heroicons-outline:presentation-chart-line',
	table: 'heroicons-outline:table-cells',
	kpis: 'heroicons-outline:sparkles',
	timeline: 'heroicons-outline:clock',
	map: 'heroicons-outline:map',
	alert: 'heroicons-outline:exclamation-triangle'
};

const CATEGORY_COLORS: Record<string, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> =
	{
		rodeo: 'success',
		pesaje: 'info',
		reproduccion: 'secondary',
		sanidad: 'error',
		nutricion: 'warning',
		stock: 'primary',
		operaciones: 'default'
	};

/**
 * Presentational card for an individual suggested business query.
 * Displays category badge, visualization type, the question prompt, and its business context.
 */
export function SuggestedQueryCard({ query, onPick, onSimulate, disabled = false }: SuggestedQueryCardProps) {
	const outputIcon = OUTPUT_ICONS[query.outputType] || 'heroicons-outline:document-text';
	const categoryColor = CATEGORY_COLORS[query.category] || 'default';
	const hasSimulation = import.meta.env.DEV && Boolean(query.simulationPresetKey) && Boolean(onSimulate);

	return (
		<Box
			onClick={() => {
				if (!disabled) onPick(query.prompt);
			}}
			sx={{
				p: 2,
				borderRadius: '8px',
				border: 1,
				borderColor: 'divider',
				bgcolor: 'background.paper',
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'space-between',
				gap: 1.5,
				cursor: disabled ? 'default' : 'pointer',
				transition: 'all 0.15s ease',
				opacity: disabled ? 0.6 : 1,
				'&:hover': disabled
					? {}
					: {
							borderColor: 'primary.main',
							bgcolor: 'action.hover',
							boxShadow: 1
						}
			}}
		>
			<Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
				<Stack
					direction="row"
					spacing={1}
					alignItems="center"
					justifyContent="space-between"
					flexWrap="wrap"
					useFlexGap
				>
					<Stack
						direction="row"
						spacing={0.75}
						alignItems="center"
					>
						<Chip
							label={query.categoryLabel}
							size="small"
							color={categoryColor}
							variant="outlined"
							sx={{
								height: 22,
								fontSize: '0.675rem',
								fontWeight: 600,
								borderRadius: '4px'
							}}
						/>
						<Chip
							icon={<FuseSvgIcon size={12}>{outputIcon}</FuseSvgIcon>}
							label={query.outputLabel}
							size="small"
							sx={{
								height: 22,
								fontSize: '0.675rem',
								bgcolor: 'action.hover',
								color: 'text.secondary',
								borderRadius: '4px'
							}}
						/>
					</Stack>

					{hasSimulation && (
						<Tooltip title="Preset disponible para simular en entorno de desarrollo">
							<Chip
								icon={<FuseSvgIcon size={12}>heroicons-outline:beaker</FuseSvgIcon>}
								label="Simulación DEV"
								size="small"
								color="secondary"
								sx={{
									height: 20,
									fontSize: '0.625rem',
									fontWeight: 600,
									borderRadius: '4px'
								}}
							/>
						</Tooltip>
					)}
				</Stack>

				<Typography
					sx={{
						fontSize: '0.925rem',
						fontWeight: 600,
						color: 'text.primary',
						lineHeight: 1.35
					}}
				>
					{query.prompt}
				</Typography>

				<Typography
					sx={{
						fontSize: '0.8rem',
						color: 'text.secondary',
						lineHeight: 1.45
					}}
				>
					{query.description}
				</Typography>
			</Box>

			<Box
				sx={{
					pt: 0.5,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'flex-end',
					gap: 1
				}}
			>
				{hasSimulation && (
					<Button
						size="small"
						variant="outlined"
						color="secondary"
						disabled={disabled}
						onClick={(e) => {
							e.stopPropagation();

							if (query.simulationPresetKey && onSimulate) {
								onSimulate(query.simulationPresetKey, query.prompt);
							}
						}}
						startIcon={<FuseSvgIcon size={14}>heroicons-outline:beaker</FuseSvgIcon>}
						sx={{
							borderRadius: '6px',
							fontSize: '0.75rem',
							textTransform: 'none',
							py: 0.25,
							px: 1
						}}
					>
						Simular
					</Button>
				)}

				<Button
					size="small"
					variant="contained"
					color="primary"
					disabled={disabled}
					onClick={(e) => {
						e.stopPropagation();
						onPick(query.prompt);
					}}
					startIcon={<FuseSvgIcon size={14}>lucide:sparkles</FuseSvgIcon>}
					sx={{
						borderRadius: '6px',
						fontSize: '0.75rem',
						textTransform: 'none',
						py: 0.25,
						px: 1.25
					}}
				>
					Consultar
				</Button>
			</Box>
		</Box>
	);
}

export default SuggestedQueryCard;

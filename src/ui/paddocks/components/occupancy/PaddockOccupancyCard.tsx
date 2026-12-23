import { Box, ButtonBase, Chip, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { formatHa, sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';
import WaterMark from '../waterlogging/WaterMark';
import { serviceEnded } from './servingBullsText';

interface PaddockOccupancyCardProps {
	paddock: PaddockOccupancy;
	selected: boolean;
	onSelect: (paddockId: number) => void;
}

const SERVICE_ACCENT = '#C2410C';
/** Same slate as the detail badge: the service ended and only its bulls are left. */
const ENDED_ACCENT = '#64748B';

/**
 * Compact selectable paddock card for the sidebar rail.
 * Surfaces occupancy state, area, stock load, active service, and open alerts at a glance.
 */
export default function PaddockOccupancyCard({ paddock, selected, onSelect }: PaddockOccupancyCardProps) {
	const area = formatHa(paddock.areaHa);
	const secondaryMetrics = paddock.isOccupied
		? [
				area,
				paddock.headsPerHa !== null ? `${paddock.headsPerHa.toLocaleString('es-AR')} cab/ha` : null
			].filter(Boolean)
		: [area, 'Sin lotes'].filter(Boolean);

	const statusText = paddock.isOccupied
		? `Ocupado · ${sinceLabel(paddock.daysOccupied ?? 0)}`
		: paddock.daysResting !== null
			? `Descansa · ${sinceLabel(paddock.daysResting)}`
			: 'Sin uso';

	const batchLabel =
		paddock.batches.length === 1 ? '1 lote' : paddock.batches.length > 1 ? `${paddock.batches.length} lotes` : null;

	return (
		<ButtonBase
			component="button"
			type="button"
			onClick={() => onSelect(paddock.id)}
			aria-pressed={selected}
			sx={(theme) => ({
				width: '100%',
				display: 'block',
				textAlign: 'left',
				borderRadius: '8px',
				p: 1.5,
				border: 1,
				borderColor: selected ? 'primary.main' : alpha(theme.palette.text.primary, 0.1),
				bgcolor: selected
					? alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.18 : 0.1)
					: 'background.paper',
				boxShadow: selected
					? `0 2px 8px ${alpha(theme.palette.primary.main, 0.14)}`
					: theme.palette.mode === 'dark'
						? '0 1px 2px rgba(0,0,0,0.35)'
						: '0 1px 2px rgba(15, 23, 42, 0.06)',
				transition: theme.transitions.create(['border-color', 'background-color', 'box-shadow'], {
					duration: theme.transitions.duration.shortest
				}),
				'&:hover': {
					borderColor: selected ? 'primary.main' : alpha(theme.palette.text.primary, 0.22),
					bgcolor: selected
						? alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.22 : 0.13)
						: theme.palette.mode === 'dark'
							? 'rgba(255,255,255,0.06)'
							: '#FFFFFF',
					boxShadow: selected
						? `0 2px 8px ${alpha(theme.palette.primary.main, 0.18)}`
						: '0 2px 6px rgba(15, 23, 42, 0.09)'
				},
				'&:focus-visible': {
					outline: `2px solid ${theme.palette.primary.main}`,
					outlineOffset: 1
				}
			})}
		>
			<Stack
				direction="row"
				alignItems="flex-start"
				justifyContent="space-between"
				spacing={1}
			>
				<Stack
					direction="row"
					alignItems="center"
					spacing={0.75}
					sx={{ minWidth: 0 }}
				>
					<Typography
						noWrap
						sx={{
							fontSize: '0.88rem',
							fontWeight: 700,
							color: selected ? 'primary.main' : 'text.primary'
						}}
					>
						{paddock.name}
					</Typography>
					{paddock.kind === 'PEN' && (
						<Chip
							label="Corral"
							size="small"
							sx={{ height: 18, fontSize: '0.65rem', fontWeight: 600 }}
						/>
					)}
				</Stack>
				<Chip
					size="small"
					variant={paddock.isOccupied ? 'outlined' : 'filled'}
					color={paddock.isOccupied ? 'primary' : 'default'}
					label={statusText}
					sx={{
						height: 20,
						fontSize: '0.66rem',
						fontWeight: 600,
						flexShrink: 0,
						'& .MuiChip-label': { px: 0.75 }
					}}
				/>
			</Stack>

			<Typography
				noWrap
				sx={{ mt: 0.6, fontSize: '0.76rem', color: 'text.secondary' }}
			>
				{paddock.isOccupied && (
					<Box
						component="span"
						sx={{
							fontWeight: 700,
							color: 'text.primary',
							fontVariantNumeric: 'tabular-nums'
						}}
					>
						{`${paddock.heads.toLocaleString('es-AR')} cab.`}
					</Box>
				)}
				{paddock.isOccupied && secondaryMetrics.length > 0 ? ' · ' : ''}
				{secondaryMetrics.join(' · ') || (paddock.isOccupied ? '' : '—')}
			</Typography>

			{(batchLabel || paddock.waterlogging || paddock.service || paddock.openIncidents.length > 0) && (
				<Stack
					direction="row"
					alignItems="center"
					flexWrap="wrap"
					useFlexGap
					spacing={0.75}
					sx={{ mt: 0.85 }}
				>
					{batchLabel && (
						<Typography sx={{ fontSize: '0.7rem', fontWeight: 600, color: 'text.secondary' }}>
							{batchLabel}
						</Typography>
					)}
					<WaterMark
						paddock={paddock}
						fontSize="0.7rem"
					/>
					{paddock.service && (
						<Box
							sx={{
								display: 'inline-flex',
								alignItems: 'center',
								gap: 0.45,
								px: 0.75,
								py: 0.15,
								borderRadius: '4px',
								bgcolor: serviceEnded(paddock.service) ? ENDED_ACCENT : SERVICE_ACCENT,
								color: '#FFFFFF'
							}}
						>
							<FuseSvgIcon size={11}>heroicons-outline:fire</FuseSvgIcon>
							<Typography
								component="span"
								sx={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.04em', lineHeight: 1.3 }}
							>
								{serviceEnded(paddock.service) ? 'TOROS SOLOS' : 'EN SERVICIO'}
							</Typography>
							<Typography
								component="span"
								aria-hidden="true"
								sx={{ fontSize: '0.62rem', opacity: 0.6 }}
							>
								·
							</Typography>
							<Typography
								component="span"
								sx={{ fontSize: '0.62rem', fontFamily: 'monospace', fontWeight: 600, lineHeight: 1.3 }}
							>
								{[paddock.service.code, ...paddock.service.together.map((t) => t.code)].join(' + ')}
							</Typography>
						</Box>
					)}
					{paddock.openIncidents.length > 0 && (
						<Box
							sx={(theme) => ({
								display: 'inline-flex',
								alignItems: 'center',
								gap: 0.4,
								px: 0.75,
								py: 0.15,
								borderRadius: '4px',
								bgcolor: alpha(theme.palette.warning.main, 0.15),
								color: theme.palette.warning.dark
							})}
						>
							<FuseSvgIcon size={12}>heroicons-outline:exclamation-triangle</FuseSvgIcon>
							<Typography sx={{ fontSize: '0.66rem', fontWeight: 700, lineHeight: 1.3 }}>
								{paddock.openIncidents.length === 1
									? '1 alerta'
									: `${paddock.openIncidents.length} alertas`}
							</Typography>
						</Box>
					)}
				</Stack>
			)}
		</ButtonBase>
	);
}

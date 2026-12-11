import { Box, Stack, Tooltip, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import {
	formatDate,
	formatHa,
	PADDOCK_KIND_LABEL,
	sinceLabel,
	weighedCategories
} from '@/core/paddocks/domain/rules/paddockRules';

interface StatItem {
	label: string;
	value: string;
	hint?: string | null;
	icon: string;
	accent: string;
	valueColor?: string;
}

const formatKg = (value: number | null) => (!value ? '—' : `${Math.round(value).toLocaleString('es-AR')} kg`);

function buildStats(paddock: PaddockOccupancy): StatItem[] {
	const area = formatHa(paddock.areaHa);

	if (!paddock.isOccupied) {
		return [
			{
				label: 'Cabezas',
				value: '0',
				hint: 'sin lotes activos',
				icon: 'heroicons-outline:squares-2x2',
				accent: '#64748B'
			},
			{
				label: 'Superficie',
				value: area ?? '—',
				hint: PADDOCK_KIND_LABEL[paddock.kind],
				icon: 'heroicons-outline:map',
				accent: '#0F766E'
			},
			{
				label: 'Descanso',
				value: paddock.daysResting !== null ? sinceLabel(paddock.daysResting) : '—',
				hint: paddock.lastLeftOn ? `desde el ${formatDate(paddock.lastLeftOn)}` : 'sin uso registrado',
				icon: 'heroicons-outline:clock',
				accent: '#15803D',
				valueColor: paddock.daysResting !== null ? '#15803D' : undefined
			}
		];
	}

	const categories = weighedCategories(paddock);
	const singleAverage =
		categories.length === 1
			? `${Math.round(categories[0].averageKg ?? 0).toLocaleString('es-AR')} kg/cab prom. · ${categories[0].name ?? 'Sin categoría'}`
			: null;

	return [
		{
			label: 'Cabezas',
			value: paddock.heads.toLocaleString('es-AR'),
			hint: `${paddock.batches.length} ${paddock.batches.length === 1 ? 'lote' : 'lotes'}`,
			icon: 'heroicons-outline:squares-2x2',
			accent: '#166534',
			valueColor: '#14532D'
		},
		{
			label: 'Kg en pie',
			value: formatKg(paddock.totalKg),
			hint: singleAverage ?? (paddock.batches.length > 1 ? `suma de los ${paddock.batches.length} lotes` : null),
			icon: 'heroicons-outline:scale',
			accent: '#0369A1'
		},
		paddock.headsPerHa !== null
			? {
					label: 'Carga',
					value: `${paddock.headsPerHa.toLocaleString('es-AR')} cab/ha`,
					hint: area,
					icon: 'heroicons-outline:chart-bar',
					accent: '#0F766E'
				}
			: {
					label: 'Superficie',
					value: area ?? '—',
					hint: PADDOCK_KIND_LABEL[paddock.kind],
					icon: 'heroicons-outline:map',
					accent: '#0F766E'
				},
		{
			label: 'Ocupación',
			value: sinceLabel(paddock.daysOccupied ?? 0),
			hint: paddock.occupiedSince ? `desde el ${formatDate(paddock.occupiedSince)}` : null,
			icon: 'heroicons-outline:calendar-days',
			accent: '#B45309'
		}
	];
}

/** Contrasted KPI cards strip + compact horizontal category-weight row when multiple categories are weighed. */
export default function PaddockDetailStats({ paddock }: { paddock: PaddockOccupancy }) {
	const stats = buildStats(paddock);
	const categories = paddock.isOccupied ? weighedCategories(paddock) : [];

	return (
		<Box
			sx={{
				px: 3,
				py: 2,
				bgcolor: 'background.paper',
				borderBottom: 1,
				borderColor: 'divider'
			}}
		>
			<Box
				sx={{
					display: 'grid',
					gap: 1.5,
					gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))'
				}}
			>
				{stats.map((stat) => (
					<Box
						key={stat.label}
						sx={(theme) => ({
							px: 2,
							py: 1.5,
							borderRadius: '8px',
							bgcolor: alpha(stat.accent, theme.palette.mode === 'dark' ? 0.14 : 0.06),
							border: 1,
							borderColor: alpha(stat.accent, theme.palette.mode === 'dark' ? 0.28 : 0.16)
						})}
					>
						<Stack
							direction="row"
							alignItems="center"
							justifyContent="space-between"
							spacing={1}
						>
							<Typography
								sx={{
									fontSize: '0.7rem',
									fontWeight: 700,
									textTransform: 'uppercase',
									letterSpacing: '0.04em',
									color: 'text.secondary'
								}}
							>
								{stat.label}
							</Typography>
							<Box
								sx={{
									width: 24,
									height: 24,
									borderRadius: '6px',
									display: 'inline-flex',
									alignItems: 'center',
									justifyContent: 'center',
									bgcolor: alpha(stat.accent, 0.12),
									color: stat.accent,
									flexShrink: 0
								}}
							>
								<FuseSvgIcon size={14}>{stat.icon}</FuseSvgIcon>
							</Box>
						</Stack>
						<Typography
							sx={(theme) => ({
								fontSize: '1.35rem',
								fontWeight: 800,
								lineHeight: 1.2,
								mt: 0.75,
								fontVariantNumeric: 'tabular-nums',
								color:
									stat.valueColor && theme.palette.mode !== 'dark'
										? stat.valueColor
										: 'text.primary'
							})}
						>
							{stat.value}
						</Typography>
						{stat.hint && (
							<Typography
								noWrap
								sx={{ fontSize: '0.73rem', color: 'text.secondary', mt: 0.35 }}
							>
								{stat.hint}
							</Typography>
						)}
					</Box>
				))}
			</Box>

			{categories.length > 1 && (
				<Box
					sx={{
						mt: 1.5,
						pt: 1.25,
						borderTop: 1,
						borderColor: 'divider',
						display: 'flex',
						flexWrap: 'wrap',
						alignItems: 'center',
						columnGap: 1.5,
						rowGap: 0.5
					}}
				>
					<Typography
						sx={{
							fontSize: '0.7rem',
							fontWeight: 700,
							textTransform: 'uppercase',
							letterSpacing: '0.04em',
							color: 'text.secondary',
							mr: 0.5
						}}
					>
						Peso prom. por categoría
					</Typography>

					{categories.map((cat, index) => (
						<Box
							key={cat.categoryId ?? cat.name ?? index}
							sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.5 }}
						>
							{index > 0 && (
								<Typography
									component="span"
									aria-hidden="true"
									sx={{ fontSize: '0.75rem', color: 'text.disabled' }}
								>
									·
								</Typography>
							)}
							<Tooltip
								title={`${cat.weighed.toLocaleString('es-AR')} ${cat.weighed === 1 ? 'cabeza pesada' : 'cabezas pesadas'}`}
							>
								<Typography
									component="span"
									sx={{
										fontSize: '0.78rem',
										color: 'text.secondary',
										cursor: 'default'
									}}
								>
									{`${cat.name ?? 'Sin categoría'} `}
									<Box
										component="span"
										sx={{
											fontWeight: 700,
											color: 'text.primary',
											fontVariantNumeric: 'tabular-nums'
										}}
									>
										{`${Math.round(cat.averageKg ?? 0).toLocaleString('es-AR')} kg`}
									</Box>
								</Typography>
							</Tooltip>
						</Box>
					))}
				</Box>
			)}
		</Box>
	);
}

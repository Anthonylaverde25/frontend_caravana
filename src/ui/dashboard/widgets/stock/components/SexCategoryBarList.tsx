import { Box, Tooltip, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { HerdSexBreakdown } from '../types/herdGraph.types';
import { formatNumber, formatPercent } from '../../../theme/formatters';

interface SexCategoryBarListProps {
	data: HerdSexBreakdown;
	/** Shared maximum across both female and male categories so bar lengths compare honestly side-by-side. */
	sharedMaxHeads: number;
	accentColor: string;
}

/**
 * Clean editorial horizontal bar list for herd demography by category.
 * Uses a shared scale across Hembras and Machos so visual proportions are directly comparable.
 */
export function SexCategoryBarList({ data, sharedMaxHeads, accentColor }: SexCategoryBarListProps) {
	if (data.categories.length === 0) {
		return (
			<Box sx={{ py: 3, textAlign: 'center' }}>
				<Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
					Sin animales registrados en esta categoría.
				</Typography>
			</Box>
		);
	}

	const scaleMax = Math.max(1, sharedMaxHeads);
	const sexLabel = data.sex === 'H' ? 'hembras' : 'machos';

	return (
		<Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
			<Box
				sx={{
					display: 'grid',
					gridTemplateColumns: 'minmax(96px, 1.15fr) minmax(80px, 1.6fr) 48px 54px',
					alignItems: 'center',
					gap: 1.25,
					pb: 0.75,
					borderBottom: 1,
					borderColor: 'divider'
				}}
			>
				<Typography noWrap sx={{ fontSize: '0.7rem', fontWeight: 600, color: 'text.secondary' }}>
					Categoría
				</Typography>
				<Typography noWrap sx={{ fontSize: '0.7rem', fontWeight: 600, color: 'text.secondary' }}>
					Volumen (escala común)
				</Typography>
				<Typography
					align="right"
					noWrap
					sx={{ fontSize: '0.7rem', fontWeight: 600, color: 'text.secondary' }}
				>
					Cab.
				</Typography>
				<Typography
					align="right"
					noWrap
					sx={{ fontSize: '0.7rem', fontWeight: 600, color: 'text.secondary' }}
				>
					Part.
				</Typography>
			</Box>

			{data.categories.map((cat, idx) => {
				const widthPct = Math.min(100, (cat.heads / scaleMax) * 100);
				const barOpacity = Math.max(0.5, 1 - idx * 0.12);

				return (
					<Tooltip
						key={cat.id}
						placement="top"
						title={`${cat.label}: ${formatNumber(cat.heads)} cab. · ${formatPercent(cat.pctOfSex, 1)} de ${sexLabel} · ${formatPercent(cat.pctOfTotal, 1)} del rodeo`}
					>
						<Box
							sx={{
								display: 'grid',
								gridTemplateColumns: 'minmax(96px, 1.15fr) minmax(80px, 1.6fr) 48px 54px',
								alignItems: 'center',
								gap: 1.25,
								py: 0.875,
								borderBottom: idx < data.categories.length - 1 ? 1 : 0,
								borderColor: (theme) =>
									theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.05)',
								transition: 'background-color 120ms ease',
								'&:hover': {
									bgcolor: (theme) => alpha(accentColor, theme.palette.mode === 'dark' ? 0.08 : 0.04)
								}
							}}
						>
							<Typography
								noWrap
								sx={{ fontSize: '0.8125rem', fontWeight: 500, color: 'text.primary' }}
							>
								{cat.label}
							</Typography>

							<Box
								sx={{
									height: 8,
									width: '100%',
									borderRadius: '2px',
									bgcolor: (theme) =>
										theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.05)',
									overflow: 'hidden'
								}}
							>
								<Box
									sx={{
										height: '100%',
										width: `${widthPct}%`,
										minWidth: cat.heads > 0 ? 4 : 0,
										borderRadius: '2px',
										bgcolor: accentColor,
										opacity: barOpacity,
										transition: 'width 220ms ease'
									}}
								/>
							</Box>

							<Typography
								align="right"
								sx={{
									fontSize: '0.8125rem',
									fontWeight: 700,
									color: 'text.primary',
									fontVariantNumeric: 'tabular-nums'
								}}
							>
								{formatNumber(cat.heads)}
							</Typography>

							<Typography
								align="right"
								sx={{
									fontSize: '0.75rem',
									fontWeight: 500,
									color: 'text.secondary',
									fontVariantNumeric: 'tabular-nums'
								}}
							>
								{formatPercent(cat.pctOfSex, 1)}
							</Typography>
						</Box>
					</Tooltip>
				);
			})}
		</Box>
	);
}

export default SexCategoryBarList;

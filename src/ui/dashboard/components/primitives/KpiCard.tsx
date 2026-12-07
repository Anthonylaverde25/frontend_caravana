import { ReactNode } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { DASHBOARD_SURFACE } from '../../theme/dashboardTokens';
import { AskXimonAction } from '../board/AskXimonContext';
import { askXimonRevealSx } from '../board/askXimonRevealSx';

interface KpiCardProps {
	/** Full indicator name, never abbreviated. */
	label: string;
	status?: ReactNode;
	value: ReactNode;
	unit?: string;
	/** Optional thin top domain accent stripe (2.5px). */
	accentColor?: string;
	/** Reference visual: ReferenceBar, StackedBar or a sparkline. */
	visual?: ReactNode;
	/** "x de y" context line with the denominator and the deltas. */
	context: ReactNode;
	/** Data freshness and coverage. */
	footnote?: ReactNode;
}

/**
 * Canonical compact architectural KPI cell: crisp 6px border, subtle elevation over tinted canvas,
 * optional 2.5px top domain accent stripe, tabular figures, and zero hover bounce.
 */
export function KpiCard({ label, status, value, unit, visual, context, footnote }: KpiCardProps) {
	return (
		<Paper
			elevation={0}
			component="article"
			sx={{
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
				border: 1,
				borderColor: (theme) =>
					theme.palette.mode === 'dark' ? DASHBOARD_SURFACE.cardBorderDark : DASHBOARD_SURFACE.cardBorderLight,
				borderRadius: '6px',
				bgcolor: 'background.paper',
				boxShadow: (theme) =>
					theme.palette.mode === 'dark' ? DASHBOARD_SURFACE.cardShadowDark : DASHBOARD_SURFACE.cardShadowLight,
				overflow: 'hidden',
				transition: 'border-color 140ms ease, box-shadow 140ms ease',
				...askXimonRevealSx,
				'&:hover': {
					borderColor: (theme) =>
						theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.22)' : '#B8C4D0',
					boxShadow: (theme) =>
						theme.palette.mode === 'dark'
							? '0 2px 6px rgba(0,0,0,0.45)'
							: '0 2px 6px rgba(15, 23, 42, 0.08)'
				}
			}}
		>
			<Box
				sx={{
					px: 2,
					py: 1,
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center',
					gap: 0.75,
					borderBottom: 1,
					borderColor: 'divider',
					bgcolor: (theme) =>
						theme.palette.mode === 'dark' ? DASHBOARD_SURFACE.headerBgDark : DASHBOARD_SURFACE.headerBgLight
				}}
			>
				<Typography
					sx={{
						fontSize: '0.78125rem',
						fontWeight: 700,
						letterSpacing: '-0.01em',
						color: 'text.primary',
						lineHeight: 1.25
					}}
				>
					{label}
				</Typography>
				<Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0, my: -0.5 }}>
					<AskXimonAction subject={label} />
				</Box>
			</Box>

			<Box
				sx={{
					flex: 1,
					px: 2,
					py: 1.5,
					display: 'flex',
					flexDirection: 'column',
					gap: 1
				}}
			>
				{typeof value === 'string' || typeof value === 'number' ? (
					<Box
						sx={{
							display: 'flex',
							alignItems: 'baseline',
							justifyContent: 'space-between',
							gap: 1,
							flexWrap: 'wrap'
						}}
					>
						<Box sx={{ display: 'inline-flex', alignItems: 'baseline', gap: 0.5, minWidth: 0 }}>
							<Typography
								sx={{
									fontSize: { xs: '1.5rem', sm: '1.7rem' },
									fontWeight: 700,
									letterSpacing: '-0.03em',
									lineHeight: 1.05,
									fontVariantNumeric: 'tabular-nums',
									color: 'text.primary'
								}}
							>
								{value}
							</Typography>
							{unit && (
								<Typography sx={{ fontSize: '0.75rem', fontWeight: 500, color: 'text.secondary' }}>
									{unit}
								</Typography>
							)}
						</Box>
						{status && <Box sx={{ alignSelf: 'center', flexShrink: 0 }}>{status}</Box>}
					</Box>
				) : (
					<Box>{value}</Box>
				)}

				{visual}

				<Box
					sx={{
						mt: 'auto',
						fontSize: '0.75rem',
						color: 'text.secondary',
						lineHeight: 1.35,
						fontVariantNumeric: 'tabular-nums',
						'& strong': { color: 'text.primary', fontWeight: 600 }
					}}
				>
					{context}
				</Box>
			</Box>

			{footnote && (
				<Box
					sx={{
						px: 2,
						py: 0.875,
						borderTop: 1,
						borderColor: 'divider',
						bgcolor: (theme) =>
							theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.015)' : 'rgba(15,23,42,0.012)',
						fontSize: '0.6875rem',
						color: 'text.secondary',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
						gap: 1
					}}
				>
					{footnote}
				</Box>
			)}
		</Paper>
	);
}

export default KpiCard;

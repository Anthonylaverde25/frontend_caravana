import { ReactNode } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { DASHBOARD_SURFACE } from '../../theme/dashboardTokens';
import { AskXimonAction } from '../board/AskXimonContext';
import { askXimonRevealSx } from '../board/askXimonRevealSx';

interface WidgetCardProps {
	title?: string;
	subtitle?: ReactNode;
	/** Right side of the header: filters, links, toggles. */
	actions?: ReactNode;
	footnote?: ReactNode;
	/** Removes body padding so tables can bleed to the card edges. */
	flush?: boolean;
	children: ReactNode;
}

/** Shared architectural surface for non-KPI widgets: crisp 6px frame, compact header, optional footnote. */
export function WidgetCard({ title, subtitle, actions, footnote, flush = false, children }: WidgetCardProps) {
	const hasHeader = Boolean(title || actions);

	return (
		<Paper
			elevation={0}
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
				...askXimonRevealSx
			}}
		>
			{hasHeader && (
				<Box
					sx={{
						px: { xs: 1.75, sm: 2.25 },
						py: 1.35,
						display: 'flex',
						flexWrap: { xs: 'wrap', sm: 'nowrap' },
						justifyContent: 'space-between',
						alignItems: 'center',
						gap: 1.5,
						borderBottom: 1,
						borderColor: 'divider',
						bgcolor: (theme) =>
							theme.palette.mode === 'dark' ? DASHBOARD_SURFACE.headerBgDark : DASHBOARD_SURFACE.headerBgLight
					}}
				>
					<Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25, minWidth: 0, flex: { xs: '1 1 auto', sm: '0 1 auto' }, maxWidth: '100%' }}>
						{title && (
							<Typography
								component="h2"
								sx={{
									fontSize: '0.875rem',
									fontWeight: 700,
									letterSpacing: '-0.01em',
									color: 'text.primary',
									lineHeight: 1.25
								}}
							>
								{title}
							</Typography>
						)}
						{subtitle && (
							<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', lineHeight: 1.35 }}>
								{subtitle}
							</Typography>
						)}
					</Box>
					<Box
						sx={{
							flexShrink: { xs: 1, sm: 0 },
							minWidth: 0,
							maxWidth: '100%',
							ml: 'auto',
							display: 'flex',
							alignItems: 'center',
							gap: 0.75
						}}
					>
						{actions}
						<AskXimonAction subject={title} />
					</Box>
				</Box>
			)}
			<Box
				sx={{
					flex: '1 1 auto',
					px: flush ? 0 : { xs: 1.5, sm: 2.25 },
					py: flush ? 0 : 1.75,
					display: 'flex',
					flexDirection: 'column',
					gap: 1.5
				}}
			>
				{children}
			</Box>
			{footnote && (
				<Box
					sx={{
						px: 2.25,
						py: 1,
						borderTop: 1,
						borderColor: 'divider',
						bgcolor: (theme) =>
							theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.015)' : 'rgba(0,0,0,0.012)'
					}}
				>
					<Typography sx={{ fontSize: '0.71875rem', color: 'text.secondary', lineHeight: 1.3 }}>
						{footnote}
					</Typography>
				</Box>
			)}
		</Paper>
	);
}

export default WidgetCard;

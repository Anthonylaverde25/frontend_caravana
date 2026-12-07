import { Box, ButtonBase, Paper, Tooltip, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useNavigate } from 'react-router';
import { useCriticalAlerts } from '../../hooks/useCriticalAlerts';
import { DASHBOARD_COLORS, DASHBOARD_SURFACE, toneColors } from '../../theme/dashboardTokens';
import { BoardWidgetInstance, WidgetRenderProps, getEffectiveDimensions } from '../../types/dashboard.types';
import { AskXimonAction } from '../board/AskXimonContext';
import { askXimonRevealSx } from '../board/askXimonRevealSx';

export interface CriticalAlertsAsideProps {
	className?: string;
	instance?: BoardWidgetInstance;
}

const SEVERITY_RANK: Record<string, number> = { error: 0, warning: 1, info: 2 };

/**
 * Minimalist single-row operational attention strip ordered by urgency (critical -> warning -> info).
 * Shows priority dot, title, count, and direct action per cell; full detail appears on tooltip hover.
 */
export function CriticalAlertsAside({ className, instance }: CriticalAlertsAsideProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const navigate = useNavigate();
	const { alerts, hasAlerts, isLoading } = useCriticalAlerts();

	if (isLoading && alerts.length === 0) {
		return null;
	}

	const { colSpan } = instance ? getEffectiveDimensions(instance) : { colSpan: 4 };
	const isWide = colSpan >= 3;

	const sortedAlerts = [...alerts].sort(
		(a, b) => (SEVERITY_RANK[a.severity] ?? 3) - (SEVERITY_RANK[b.severity] ?? 3)
	);

	const desktopCols = isWide ? Math.min(Math.max(sortedAlerts.length, 1), 4) : 1;

	const errorCount = alerts.filter((a) => a.severity === 'error').length;
	const warningCount = alerts.filter((a) => a.severity === 'warning').length;
	const headerTone = !hasAlerts ? 'ok' : errorCount > 0 ? 'bad' : warningCount > 0 ? 'warn' : 'info';
	const badgeColors = toneColors(headerTone, isDark);

	return (
		<Paper
			elevation={0}
			component="aside"
			aria-label="Requiere atención"
			className={className}
			sx={{
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
				border: 1,
				borderColor: (t) =>
					t.palette.mode === 'dark' ? DASHBOARD_SURFACE.cardBorderDark : DASHBOARD_SURFACE.cardBorderLight,
				borderRadius: '6px',
				bgcolor: 'background.paper',
				boxShadow: (t) =>
					t.palette.mode === 'dark' ? DASHBOARD_SURFACE.cardShadowDark : DASHBOARD_SURFACE.cardShadowLight,
				overflow: 'hidden',
				...askXimonRevealSx
			}}
		>
			<Box
				sx={{
					px: 2,
					py: 0.875,
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center',
					gap: 1,
					borderBottom: hasAlerts ? 1 : 0,
					borderColor: 'divider',
					bgcolor: (t) =>
						t.palette.mode === 'dark' ? DASHBOARD_SURFACE.headerBgDark : DASHBOARD_SURFACE.headerBgLight
				}}
			>
				<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.875, minWidth: 0 }}>
					<Typography
						component="h2"
						sx={{
							fontSize: '0.78125rem',
							fontWeight: 700,
							letterSpacing: '-0.01em',
							color: 'text.primary',
							lineHeight: 1.25
						}}
					>
						Requiere atención
					</Typography>
					<Box
						component="span"
						sx={{
							display: 'inline-flex',
							alignItems: 'center',
							gap: 0.45,
							px: 0.65,
							py: 0.125,
							borderRadius: '3px',
							fontSize: '0.6875rem',
							fontWeight: 600,
							bgcolor: badgeColors.bg,
							color: badgeColors.fg,
							fontVariantNumeric: 'tabular-nums',
							lineHeight: 1.25
						}}
					>
						<Box
							component="span"
							sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: badgeColors.fg }}
						/>
						{hasAlerts ? `${alerts.length} ${alerts.length === 1 ? 'novedad' : 'novedades'}` : 'Al día'}
					</Box>
					{!hasAlerts && (
						<Typography
							noWrap
							sx={{
								display: { xs: 'none', sm: 'inline' },
								fontSize: '0.73rem',
								color: 'text.secondary',
								ml: 0.5
							}}
						>
							· Sin demoras en guías DTe, laboratorio ni tareas vencidas
						</Typography>
					)}
				</Box>

				<Box sx={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0, my: -0.5 }}>
					<AskXimonAction subject="Centro de Atención y Novedades" />
				</Box>
			</Box>

			{hasAlerts && (
				<Box
					sx={{
						display: 'grid',
						gridTemplateColumns: {
							xs: '1fr',
							sm: isWide ? 'repeat(2, minmax(0, 1fr))' : '1fr',
							md: `repeat(${desktopCols}, minmax(0, 1fr))`
						},
						flex: 1
					}}
				>
					{sortedAlerts.map((alert, idx) => {
						const dotColor =
							alert.severity === 'error'
								? DASHBOARD_COLORS.danger
								: alert.severity === 'warning'
									? DASHBOARD_COLORS.ochre
									: DASHBOARD_COLORS.info;

						const smHasTop = isWide ? idx >= 2 : idx > 0;
						const smHasLeft = isWide && idx % 2 === 1;
						const mdHasTop = idx >= desktopCols;
						const mdHasLeft = desktopCols > 1 && idx % desktopCols !== 0;

						return (
							<Tooltip
								key={alert.id}
								placement="top"
								enterDelay={250}
								title={alert.description}
							>
								<ButtonBase
									onClick={() => navigate(alert.actionUrl)}
									sx={{
										display: 'flex',
										flexDirection: 'column',
										alignItems: 'stretch',
										justifyContent: 'space-between',
										gap: 0.5,
										width: '100%',
										textAlign: 'left',
										px: 2,
										py: 1.125,
										borderStyle: 'solid',
										borderWidth: 0,
										borderTopWidth: {
											xs: idx > 0 ? 1 : 0,
											sm: smHasTop ? 1 : 0,
											md: mdHasTop ? 1 : 0
										},
										borderLeftWidth: {
											xs: 0,
											sm: smHasLeft ? 1 : 0,
											md: mdHasLeft ? 1 : 0
										},
										borderColor: (t) =>
											t.palette.mode === 'dark'
												? 'rgba(255,255,255,0.07)'
												: 'rgba(15,23,42,0.07)',
										transition: 'background-color 120ms ease',
										'&:hover': {
											bgcolor: 'action.hover',
											'& .alert-arrow': { color: 'primary.main', transform: 'translateX(2px)' }
										},
										'&.Mui-focusVisible': {
											boxShadow: (t) => `inset 0 0 0 2px ${t.palette.primary.main}`
										}
									}}
								>
									<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 0.75, minWidth: 0 }}>
										<Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.625, minWidth: 0 }}>
											<Box
												sx={{
													width: 6,
													height: 6,
													borderRadius: '50%',
													bgcolor: dotColor,
													flexShrink: 0
												}}
											/>
											<Typography
												noWrap
												sx={{
													fontSize: '0.74rem',
													fontWeight: 600,
													color: 'text.secondary',
													lineHeight: 1.25
												}}
											>
												{alert.title}
											</Typography>
										</Box>
										<FuseSvgIcon
											className="alert-arrow"
											size={12}
											sx={{
												color: 'text.disabled',
												flexShrink: 0,
												transition: 'color 120ms ease, transform 120ms ease'
											}}
										>
											heroicons-outline:arrow-right
										</FuseSvgIcon>
									</Box>

									<Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1 }}>
										<Typography
											noWrap
											sx={{
												fontSize: '0.875rem',
												fontWeight: 700,
												color: 'text.primary',
												fontVariantNumeric: 'tabular-nums',
												lineHeight: 1.2
											}}
										>
											{alert.countText}
										</Typography>
										<Typography
											noWrap
											sx={{
												fontSize: '0.7rem',
												fontWeight: 500,
												color: 'text.secondary',
												lineHeight: 1.2
											}}
										>
											{alert.actionLabel}
										</Typography>
									</Box>
								</ButtonBase>
							</Tooltip>
						);
					})}
				</Box>
			)}
		</Paper>
	);
}

/** First-class Dashboard Widget wrapper for CriticalAlertsAside. */
export function CriticalAlertsWidget({ instance }: WidgetRenderProps) {
	return <CriticalAlertsAside instance={instance} />;
}

export default CriticalAlertsAside;

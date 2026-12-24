import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';
import { Link, useLocation } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Permission, type PermissionRequirement } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import useHasModuleNavigation from '@/components/theme-layouts/layout4/hooks/useHasModuleNavigation';
import { DASHBOARD_ROUTE, PADDOCKS_ROUTE, TASKS_ROUTE, XIMON_ROUTE } from '@/ui/ximon/ximonRoutes';

interface HomeViewOption {
	id: 'ximon' | 'dashboard' | 'tasks' | 'paddocks';
	label: string;
	icon: string;
	to: string;
	permission?: PermissionRequirement;
}

const VIEWS: readonly HomeViewOption[] = [
	{ id: 'ximon', label: 'XIMON', icon: 'lucide:sparkles', to: XIMON_ROUTE },
	{ id: 'dashboard', label: 'Dashboard', icon: 'heroicons-outline:squares-2x2', to: DASHBOARD_ROUTE },
	{ id: 'tasks', label: 'Tareas', icon: 'heroicons-outline:check-circle', to: TASKS_ROUTE },
	{
		id: 'paddocks',
		label: 'Potreros',
		icon: 'heroicons-outline:map',
		to: PADDOCKS_ROUTE,
		permission: Permission.HERD_BATCHES_VIEW
	}
];

/** XIMON | Dashboard | Tareas | Potreros: compact icon-only segmented control, one click apart. */
export function HomeViewSwitcher() {
	const { pathname } = useLocation();
	const can = useCan();
	const hasModuleNavigation = useHasModuleNavigation();
	const visibleViews = VIEWS.filter((view) => can(view.permission));
	const current = pathname.startsWith(DASHBOARD_ROUTE)
		? 'dashboard'
		: pathname.startsWith(TASKS_ROUTE)
			? 'tasks'
			: pathname.startsWith(PADDOCKS_ROUTE)
				? 'paddocks'
				: 'ximon';

	// The menu of the module already lists these screens.
	if (hasModuleNavigation) return null;

	return (
		<Box
			component="nav"
			aria-label="Vista de inicio"
			sx={{
				display: 'inline-flex',
				alignItems: 'center',
				alignSelf: 'center',
				flexShrink: 0,
				gap: 0.25,
				p: '3px',
				borderRadius: '8px',
				bgcolor: (theme) =>
					theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.06) : 'action.hover'
			}}
		>
			{visibleViews.map((view) => {
				const active = view.id === current;

				return (
					<Tooltip
						key={view.id}
						title={view.label}
					>
						<ButtonBase
							component={Link}
							to={view.to}
							aria-label={view.label}
							aria-current={active ? 'page' : undefined}
							sx={{
								display: 'inline-flex',
								alignItems: 'center',
								justifyContent: 'center',
								width: 32,
								height: 28,
								borderRadius: '6px',
								color: active ? 'primary.main' : 'text.secondary',
								bgcolor: (theme) =>
									active
										? theme.palette.mode === 'dark'
											? alpha(theme.palette.primary.main, 0.18)
											: theme.palette.background.paper
										: 'transparent',
								boxShadow: (theme) =>
									active && theme.palette.mode !== 'dark'
										? '0 1px 2px rgba(15, 23, 42, 0.08)'
										: 'none',
								transition: 'background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease',
								'&:hover': {
									color: active ? 'primary.main' : 'text.primary',
									bgcolor: (theme) =>
										active
											? theme.palette.mode === 'dark'
												? alpha(theme.palette.primary.main, 0.22)
												: theme.palette.background.paper
											: alpha(theme.palette.text.primary, 0.04)
								},
								'&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 1 }
							}}
						>
							<FuseSvgIcon size={16}>{view.icon}</FuseSvgIcon>
						</ButtonBase>
					</Tooltip>
				);
			})}
		</Box>
	);
}

export default HomeViewSwitcher;

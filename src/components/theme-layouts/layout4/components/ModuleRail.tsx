import { memo } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Tooltip from '@mui/material/Tooltip';
import { Link } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { RAIL_WIDTH } from '../frameMeasures';
import { type AppModule, SETTINGS_MODULE } from '../hooks/moduleNavigation';
import useFrameColors from '../hooks/useFrameColors';
import useModules from '../hooks/useModules';

function RailButton({ module, active }: { module: AppModule; active: boolean }) {
	const colors = useFrameColors();

	return (
		<Tooltip title={module.title} placement="right">
			<ButtonBase
				component={Link}
				to={module.screens[0].url}
				aria-label={module.title}
				aria-current={active ? 'true' : undefined}
				sx={{
					width: 44,
					height: 44,
					borderRadius: '50%',
					'& > span:first-of-type': {
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						width: 34,
						height: 34,
						borderRadius: '50%',
						border: '1px solid',
						borderColor: active ? 'divider' : 'transparent',
						bgcolor: active ? 'background.paper' : 'transparent',
						color: active ? 'primary.main' : colors.soft,
						transition: 'background-color 0.15s ease'
					},
					...(!active && { '&:hover > span:first-of-type': { bgcolor: colors.hover } }),
					'&.Mui-focusVisible > span:first-of-type': { outline: 2, outlineColor: colors.ink, outlineOffset: 1 }
				}}
			>
				<span>
					<FuseSvgIcon size={19} sx={{ color: 'inherit' }}>
						{module.icon}
					</FuseSvgIcon>
				</span>
			</ButtonBase>
		</Tooltip>
	);
}

/** One icon per module the member can open; Configuración at the bottom. */
function ModuleRail() {
	const { modules, activeModule } = useModules();

	return (
		<Box
			component="nav"
			id="fuse-navbar"
			aria-label="Módulos"
			sx={{
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				gap: 0.5,
				width: RAIL_WIDTH,
				flexShrink: 0,
				pt: 0.5,
				overflowY: 'auto',
				scrollbarWidth: 'none'
			}}
		>
			{modules.map((module) => (
				<RailButton key={module.id} module={module} active={module.id === activeModule?.id} />
			))}
			<Box sx={{ flex: 1 }} />
			<RailButton module={SETTINGS_MODULE} active={activeModule?.id === SETTINGS_MODULE.id} />
		</Box>
	);
}

export default memo(ModuleRail);

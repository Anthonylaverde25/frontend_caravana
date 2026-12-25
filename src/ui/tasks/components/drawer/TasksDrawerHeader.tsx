import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface TasksDrawerHeaderProps {
	pendingCount: number;
	actionableCount: number;
	onOpenFullView: () => void;
	onClose: () => void;
}

/** Header bar for TasksQuickDrawer matching AssistantDrawerHeader visual tokens. */
export function TasksDrawerHeader({
	pendingCount,
	actionableCount,
	onOpenFullView,
	onClose
}: TasksDrawerHeaderProps) {
	const subtitle =
		actionableCount > 0
			? `${actionableCount} urgente${actionableCount === 1 ? '' : 's'} o para hoy · ${pendingCount} pendiente${pendingCount === 1 ? '' : 's'}`
			: pendingCount > 0
				? `${pendingCount} pendiente${pendingCount === 1 ? '' : 's'}`
				: 'Sin tareas pendientes';

	return (
		<Box
			sx={{
				p: 2,
				px: 2.5,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				gap: 1,
				borderBottom: 1,
				borderColor: 'divider',
				bgcolor: 'background.default',
				flexShrink: 0
			}}
		>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, flex: 1 }}>
				<FuseSvgIcon
					size={24}
					sx={{ color: 'primary.main', flexShrink: 0 }}
				>
					heroicons-outline:check-circle
				</FuseSvgIcon>
				<Box sx={{ minWidth: 0, flex: 1 }}>
					<Typography sx={{ fontSize: 'section', fontWeight: 600, lineHeight: 1.2, color: 'text.primary' }}>
						Tareas
					</Typography>
					<Typography
						noWrap
						variant="caption"
						color="text.secondary"
						sx={{ display: 'block', mt: 0.2 }}
					>
						{subtitle}
					</Typography>
				</Box>
			</Box>

			<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
				<Tooltip title="Abrir vista completa">
					<IconButton
						size="small"
						onClick={onOpenFullView}
						sx={{ color: 'primary.main' }}
						aria-label="Abrir vista completa de tareas"
					>
						<FuseSvgIcon size={20}>heroicons-outline:arrows-pointing-out</FuseSvgIcon>
					</IconButton>
				</Tooltip>
				<Tooltip title="Cerrar">
					<IconButton
						size="small"
						onClick={onClose}
						sx={{ color: 'primary.main' }}
						aria-label="Cerrar panel de tareas"
					>
						<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
					</IconButton>
				</Tooltip>
			</Box>
		</Box>
	);
}

export default TasksDrawerHeader;

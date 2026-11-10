import { useState } from 'react';
import {
	Box,
	Button,
	Divider,
	IconButton,
	ListItemIcon,
	ListItemText,
	Menu,
	MenuItem,
	Stack,
	Tooltip
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface CaravanDrawerActionsProps {
	onWeigh?: () => void;
	onMove?: () => void;
	onEdit?: () => void;
	onSell?: () => void;
	onRegisterDeath?: () => void;
}

const iconButtonSx = {
	width: 36,
	height: 36,
	borderRadius: '6px',
	border: 1,
	borderColor: 'divider',
	color: 'text.secondary'
} as const;

const buttonBaseSx = {
	height: 36,
	borderRadius: '6px',
	textTransform: 'none',
	whiteSpace: 'nowrap',
	boxShadow: 'none'
} as const;

/**
 * Actions of the caravan drawer, same pattern as the batch page header: the field action as the main
 * button, moving next to it, editing as an icon and the rare or irreversible ones (sell, death) in ⋮.
 * Each action shows only when the host passes its handler.
 */
export function CaravanDrawerActions({ onWeigh, onMove, onEdit, onSell, onRegisterDeath }: CaravanDrawerActionsProps) {
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const run = (action: () => void) => () => {
		setAnchor(null);
		action();
	};
	const hasMenu = !!onSell || !!onRegisterDeath;

	return (
		<Stack
			direction="row"
			spacing={1}
			alignItems="center"
			sx={{ mt: 1.75 }}
		>
			{onWeigh && (
				<Button
					variant="contained"
					onClick={onWeigh}
					startIcon={<FuseSvgIcon size={18}>heroicons-outline:scale</FuseSvgIcon>}
					sx={{
						...buttonBaseSx,
						px: 2.25,
						fontWeight: 700,
						bgcolor: 'primary.main',
						color: 'primary.contrastText',
						'&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' }
					}}
				>
					Pesar
				</Button>
			)}
			{onMove && (
				<Button
					variant="outlined"
					color="inherit"
					onClick={onMove}
					startIcon={
						<Box
							component="span"
							sx={{ display: 'flex', color: 'text.secondary' }}
						>
							<FuseSvgIcon size={18}>heroicons-outline:arrows-right-left</FuseSvgIcon>
						</Box>
					}
					sx={{ ...buttonBaseSx, px: 1.75, fontWeight: 600, borderColor: 'divider', color: 'text.primary' }}
				>
					Mover de lote
				</Button>
			)}

			<Box sx={{ flexGrow: 1 }} />

			{onEdit && (
				<Tooltip title="Editar">
					<IconButton
						onClick={onEdit}
						aria-label="Editar caravana"
						sx={iconButtonSx}
					>
						<FuseSvgIcon size={18}>heroicons-outline:pencil-square</FuseSvgIcon>
					</IconButton>
				</Tooltip>
			)}
			{hasMenu && (
				<>
					<IconButton
						onClick={(event) => setAnchor(event.currentTarget)}
						aria-label="Más acciones de la caravana"
						aria-haspopup="menu"
						aria-expanded={anchor ? 'true' : undefined}
						sx={{ ...iconButtonSx, bgcolor: anchor ? 'action.hover' : undefined }}
					>
						<FuseSvgIcon size={18}>heroicons-outline:ellipsis-vertical</FuseSvgIcon>
					</IconButton>
					<Menu
						anchorEl={anchor}
						open={Boolean(anchor)}
						onClose={() => setAnchor(null)}
						anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
						transformOrigin={{ vertical: 'top', horizontal: 'right' }}
						slotProps={{ paper: { sx: { minWidth: 220 } } }}
					>
						{onSell && (
							<MenuItem onClick={run(onSell)}>
								<ListItemIcon>
									<FuseSvgIcon size={18}>heroicons-outline:banknotes</FuseSvgIcon>
								</ListItemIcon>
								<ListItemText>Vender</ListItemText>
							</MenuItem>
						)}
						{onSell && onRegisterDeath && <Divider />}
						{onRegisterDeath && (
							<MenuItem
								onClick={run(onRegisterDeath)}
								sx={{ color: 'error.dark' }}
							>
								<ListItemIcon sx={{ color: 'error.dark' }}>
									<FuseSvgIcon size={18}>heroicons-outline:x-circle</FuseSvgIcon>
								</ListItemIcon>
								<ListItemText>Registrar muerte</ListItemText>
							</MenuItem>
						)}
					</Menu>
				</>
			)}
		</Stack>
	);
}

export default CaravanDrawerActions;

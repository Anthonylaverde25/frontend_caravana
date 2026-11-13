import { useState } from 'react';
import { Button, IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface ItemHeaderActionsProps {
	isActive: boolean;
	onEdit: () => void;
	onToggleActive: () => void;
	onAddPresentation: () => void;
	onEditProviders: () => void;
}

const iconButtonSx = {
	width: 36,
	height: 36,
	borderRadius: '6px',
	border: 1,
	borderColor: 'divider',
	color: 'text.secondary'
} as const;

/**
 * Header actions of the item detail page (mirrors PartnerHeaderActions).
 */
export default function ItemHeaderActions({
	isActive,
	onEdit,
	onToggleActive,
	onAddPresentation,
	onEditProviders
}: ItemHeaderActionsProps) {
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const run = (action: () => void) => () => {
		setAnchor(null);
		action();
	};

	return (
		<>
			<IconButton
				onClick={(event) => setAnchor(event.currentTarget)}
				aria-label="Más acciones"
				aria-haspopup="menu"
				sx={iconButtonSx}
			>
				<FuseSvgIcon size={18}>heroicons-outline:ellipsis-vertical</FuseSvgIcon>
			</IconButton>
			<Menu
				anchorEl={anchor}
				open={Boolean(anchor)}
				onClose={() => setAnchor(null)}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				transformOrigin={{ vertical: 'top', horizontal: 'right' }}
			>
				<MenuItem disabled={!isActive} onClick={run(onAddPresentation)}>
					<ListItemIcon>
						<FuseSvgIcon size={18}>heroicons-outline:plus-circle</FuseSvgIcon>
					</ListItemIcon>
					<ListItemText>Agregar presentación</ListItemText>
				</MenuItem>
				<MenuItem onClick={run(onEditProviders)}>
					<ListItemIcon>
						<FuseSvgIcon size={18}>heroicons-outline:truck</FuseSvgIcon>
					</ListItemIcon>
					<ListItemText>Editar proveedores</ListItemText>
				</MenuItem>
				<MenuItem onClick={run(onToggleActive)}>
					<ListItemIcon>
						<FuseSvgIcon size={18}>
							{isActive ? 'heroicons-outline:archive-box-x-mark' : 'heroicons-outline:arrow-path'}
						</FuseSvgIcon>
					</ListItemIcon>
					<ListItemText>{isActive ? 'Desactivar ítem' : 'Reactivar ítem'}</ListItemText>
				</MenuItem>
			</Menu>
			<Button
				variant="contained"
				onClick={onEdit}
				startIcon={<FuseSvgIcon size={18}>heroicons-outline:pencil-square</FuseSvgIcon>}
				sx={{
					bgcolor: 'primary.main',
					borderRadius: '6px',
					px: 2.5,
					fontWeight: 700,
					textTransform: 'none',
					boxShadow: 'none'
				}}
			>
				Editar datos
			</Button>
		</>
	);
}


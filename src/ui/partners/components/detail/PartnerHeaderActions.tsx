import { useState } from 'react';
import { Button, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface PartnerHeaderActionsProps {
	isSupplier: boolean;
	onExport: () => void;
	onEdit: () => void;
	onEditRoles: () => void;
	onAddFarm: () => void;
	onNewDocument: () => void;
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
 * Header actions of the partner detail page (mirrors HerdBatchHeaderActions).
 */
export default function PartnerHeaderActions({
	isSupplier,
	onExport,
	onEdit,
	onEditRoles,
	onAddFarm,
	onNewDocument
}: PartnerHeaderActionsProps) {
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const run = (action: () => void) => () => {
		setAnchor(null);
		action();
	};

	return (
		<>
			<Tooltip title="Exportar ficha">
				<IconButton onClick={onExport} aria-label="Exportar ficha" sx={iconButtonSx}>
					<FuseSvgIcon size={18}>heroicons-outline:arrow-down-tray</FuseSvgIcon>
				</IconButton>
			</Tooltip>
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
				<MenuItem onClick={run(onAddFarm)}>
					<ListItemIcon>
						<FuseSvgIcon size={18}>heroicons-outline:plus-circle</FuseSvgIcon>
					</ListItemIcon>
					<ListItemText>Añadir establecimiento</ListItemText>
				</MenuItem>
				<MenuItem onClick={run(onEditRoles)}>
					<ListItemIcon>
						<FuseSvgIcon size={18}>heroicons-outline:tag</FuseSvgIcon>
					</ListItemIcon>
					<ListItemText>Cambiar roles</ListItemText>
				</MenuItem>
				{isSupplier && (
					<MenuItem onClick={run(onNewDocument)}>
						<ListItemIcon>
							<FuseSvgIcon size={18}>heroicons-outline:document-plus</FuseSvgIcon>
						</ListItemIcon>
						<ListItemText>Cargar comprobante</ListItemText>
					</MenuItem>
				)}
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


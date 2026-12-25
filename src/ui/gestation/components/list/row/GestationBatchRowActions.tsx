import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
	Box,
	Button,
	IconButton,
	ListItemIcon,
	ListItemText,
	Menu,
	MenuItem,
	Stack,
	Tooltip
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { registerBirthsPath } from '@/ui/birth-orders/components/register/registerBirths';
import { herdBatchPath } from '@/ui/herd/utils/herdFormat';
import type { GestationBatchGroup } from '../gestationListUtils';
import { useOriginState } from '@/hooks/useBackUrl';

interface GestationBatchRowActionsProps {
	group: GestationBatchGroup;
	onOpenServiceOrder?: () => void;
}

const iconButtonSx = { width: 30, height: 30, minWidth: 30, minHeight: 30, p: 0, borderRadius: '8px' } as const;

/**
 * The work on a batch with pregnant females: «Registrar partos» with its name, the rest in the ⋮ menu.
 */
export function GestationBatchRowActions({ group, onOpenServiceOrder }: GestationBatchRowActionsProps) {
	const navigate = useNavigate();
	const origin = useOriginState();
	const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
	const batchId = typeof group.id === 'number' ? group.id : null;

	const go = (path: string) => {
		setMenuAnchor(null);
		navigate(path, { state: origin });
	};

	return (
		<Stack
			role="group"
			aria-label="Acciones del lote"
			direction="row"
			spacing={0.5}
			alignItems="center"
			sx={{ flexShrink: 0 }}
		>
			<Box sx={{ flex: 1, minWidth: 0 }}>
				{batchId !== null && (
					<Button
						variant="soft"
						disableElevation
						fullWidth
						onClick={() => navigate(registerBirthsPath(batchId))}
						sx={{ height: 30, minHeight: 30, px: 1.5, borderRadius: '6px', fontSize: 'support', fontWeight: 600, whiteSpace: 'nowrap' }}
					>
						Registrar partos
					</Button>
				)}
			</Box>

			<Tooltip title="Más acciones">
				<IconButton
					aria-label="Más acciones"
					aria-haspopup="menu"
					aria-expanded={menuAnchor !== null}
					onClick={(event) => setMenuAnchor(event.currentTarget)}
					sx={{
						...iconButtonSx,
						bgcolor: menuAnchor ? 'action.selected' : 'transparent'
					}}
				>
					<FuseSvgIcon size={18}>heroicons-outline:ellipsis-vertical</FuseSvgIcon>
				</IconButton>
			</Tooltip>
			<Menu
				anchorEl={menuAnchor}
				open={menuAnchor !== null}
				onClose={() => setMenuAnchor(null)}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				transformOrigin={{ vertical: 'top', horizontal: 'right' }}
				slotProps={{ paper: { sx: { width: 240, borderRadius: '10px', mt: 0.5 } } }}
			>
				<MenuItem onClick={() => go(herdBatchPath(group.id))}>
					<ListItemIcon>
						<FuseSvgIcon size={16}>heroicons-outline:arrow-top-right-on-square</FuseSvgIcon>
					</ListItemIcon>
					<ListItemText primaryTypographyProps={{ fontSize: 'support' }}>
						{group.isUnassigned ? 'Ver caravanas sin lote' : 'Abrir lote en Hacienda'}
					</ListItemText>
				</MenuItem>
				{batchId !== null && (
					<MenuItem onClick={() => go(`/birth-orders/new?batchId=${batchId}`)}>
						<ListItemIcon>
							<FuseSvgIcon size={16}>heroicons-outline:clipboard-document-list</FuseSvgIcon>
						</ListItemIcon>
						<ListItemText primaryTypographyProps={{ fontSize: 'support' }}>
							Nueva Orden de Parición
						</ListItemText>
					</MenuItem>
				)}
				{onOpenServiceOrder && (
					<MenuItem
						onClick={() => {
							setMenuAnchor(null);
							onOpenServiceOrder();
						}}
					>
						<ListItemIcon>
							<FuseSvgIcon size={16}>heroicons-outline:eye</FuseSvgIcon>
						</ListItemIcon>
						<ListItemText primaryTypographyProps={{ fontSize: 'support' }}>Ver orden de servicio</ListItemText>
					</MenuItem>
				)}
			</Menu>
		</Stack>
	);
}

export default GestationBatchRowActions;
